import Foundation
import Observation
import Core
import Backend

/// Состояние приложения: входы, данные текущего кабинета, связь с сервером.
/// Работает как веб-версия: читает всё через `ca_get` / `ca_client_get`,
/// слушает сигнал «chg» через Realtime и на всякий случай перечитывает раз в 20 секунд.
@MainActor
@Observable
final class AppModel {
    private(set) var accounts: [Account] = []
    private(set) var currentId: String?
    private(set) var snapshot = SpaceSnapshot()
    private(set) var sync: SyncState = .idle

    @ObservationIgnored private let api: API
    @ObservationIgnored private let defaults: UserDefaults
    @ObservationIgnored private var live: LiveSignal?
    @ObservationIgnored private var pollTask: Task<Void, Never>?
    @ObservationIgnored private var generation = 0
    @ObservationIgnored private var refreshing = false

    static let accountsKey = "coachapp.accounts"
    static let currentKey = "coachapp.current"

    init(api: API = API(), defaults: UserDefaults = .standard) {
        self.api = api
        self.defaults = defaults
        if let data = defaults.data(forKey: Self.accountsKey),
           let list = try? JSONDecoder().decode([Account].self, from: data) {
            accounts = list
        }
        currentId = defaults.string(forKey: Self.currentKey)
        if current == nil { currentId = accounts.first?.id }
        if let a = current { snapshot = SnapshotCache.read(a) ?? SpaceSnapshot() }
    }

    var current: Account? { accounts.first { $0.id == currentId } }

    // MARK: жизненный цикл

    func start() {
        stop()
        guard current != nil else { return }
        live = LiveSignal(config: api.config)
        pollTask = Task { [weak self] in
            while !Task.isCancelled {
                await self?.refresh()
                try? await Task.sleep(for: .seconds(20))
            }
        }
    }

    func stop() {
        pollTask?.cancel()
        pollTask = nil
        generation += 1
        if let live {
            Task { await live.stop() }
        }
        live = nil
    }

    func refresh() async {
        guard let a = current, !refreshing else { return }
        refreshing = true
        defer { refreshing = false }
        generation += 1
        let my = generation
        if case .idle = sync { sync = .loading }
        do {
            let (rows, links) = try await api.load(a)
            guard my == generation, currentId == a.id else { return }
            if a.role == .client && !rows.contains(where: { $0.kind == "client" }) {
                snapshot = SpaceSnapshot()
                sync = .failed("Приглашение больше не действует. Попросите у коуча новое")
                return
            }
            var s = SpaceSnapshot.from(rows: rows, role: a.role, clientId: a.clientId)
            s.links = links
            if s != snapshot { snapshot = s }
            sync = .ok
            SnapshotCache.write(rows: rows, links: links, for: a)
            rememberNames(for: a, from: s)
            await live?.listen(to: a.channels(links: links)) { [weak self] in
                Task { await self?.refresh() }
            }
        } catch {
            guard my == generation else { return }
            sync = .failed((error as? LocalizedError)?.errorDescription ?? "Нет связи с сервером")
        }
    }

    // MARK: входы

    func openCoach(_ input: String) async throws {
        guard let code = Codes.extract(input, role: .coach) else {
            throw BackendError.notFound("Не похоже на ссылку или код кабинета. Код коуча начинается с буквы k")
        }
        if let existing = accounts.first(where: { $0.code == code }) {
            switchTo(existing)
            return
        }
        let rows = try await api.coachRows(code: code)
        guard let profile = rows.first(where: { $0.kind == "profile" }) else {
            throw BackendError.notFound("Кабинет не найден. Проверьте ссылку")
        }
        add(Account(role: .coach, code: code, name: profile["coachName"].string ?? "Коуч"))
    }

    func createCabinet(name: String) async throws {
        let code = Codes.newCoachCode()
        try await api.createSpace(code: code)
        let account = Account(role: .coach, code: code, name: name)
        try await api.put(account, id: "profile", kind: "profile", data: NewCabinet.profile(coachName: name))
        add(account)
    }

    func joinClient(_ input: String) async throws {
        guard let code = Codes.extract(input, role: .client) else {
            throw BackendError.notFound("Не похоже на приглашение. Код клиента начинается с буквы c")
        }
        if let existing = accounts.first(where: { $0.code == code }) {
            switchTo(existing)
            return
        }
        let rows = try await api.clientRows(ccode: code)
        guard let client = rows.first(where: { $0.kind == "client" }) else {
            throw BackendError.notFound("Приглашение не найдено")
        }
        let coachName = rows.first(where: { $0.kind == "profile" })?["coachName"].string ?? ""
        add(Account(role: .client, code: code, clientId: client.id,
                    name: client["name"].string ?? "Клиент", coachName: coachName))
    }

    func switchTo(_ account: Account) {
        guard account.id != currentId else { return }
        stop()
        currentId = account.id
        snapshot = SnapshotCache.read(account) ?? SpaceSnapshot()
        sync = .idle
        save()
        start()
    }

    func signOut(_ account: Account) {
        accounts.removeAll { $0.id == account.id }
        SnapshotCache.remove(account)
        if account.id == currentId {
            stop()
            currentId = nil
            snapshot = SpaceSnapshot()
            sync = .idle
            if let next = accounts.first { switchTo(next) }
        }
        save()
    }

    private func add(_ account: Account) {
        accounts.removeAll { $0.id == account.id }
        accounts.append(account)
        save()
        currentId = nil
        switchTo(account)
    }

    private func rememberNames(for a: Account, from s: SpaceSnapshot) {
        guard let i = accounts.firstIndex(where: { $0.id == a.id }) else { return }
        var updated = accounts[i]
        switch a.role {
        case .coach:
            if !s.coachName.isEmpty { updated.name = s.coachName }
        case .client:
            if let me = s.clients.first { updated.name = me.name }
            if !s.coachName.isEmpty { updated.coachName = s.coachName }
        }
        if updated != accounts[i] {
            accounts[i] = updated
            save()
        }
    }

    private func save() {
        if let data = try? JSONEncoder().encode(accounts) {
            defaults.set(data, forKey: Self.accountsKey)
        }
        defaults.set(currentId, forKey: Self.currentKey)
    }
}

/// Последние данные с сервера на телефоне: экран открывается сразу, даже без сети.
enum SnapshotCache {
    struct Stored: Codable {
        var rows: [Row]
        var links: [String: String]
    }

    static func url(for a: Account) -> URL? {
        FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask).first?
            .appendingPathComponent("space-\(a.code).json")
    }

    static func read(_ a: Account) -> SpaceSnapshot? {
        guard let url = url(for: a), let data = try? Data(contentsOf: url),
              let stored = try? JSONDecoder().decode(Stored.self, from: data) else { return nil }
        var s = SpaceSnapshot.from(rows: stored.rows, role: a.role, clientId: a.clientId)
        s.links = stored.links
        return s
    }

    static func write(rows: [Row], links: [String: String], for a: Account) {
        guard let url = url(for: a), let data = try? JSONEncoder().encode(Stored(rows: rows, links: links)) else { return }
        try? data.write(to: url, options: .atomic)
    }

    static func remove(_ a: Account) {
        guard let url = url(for: a) else { return }
        try? FileManager.default.removeItem(at: url)
    }
}
