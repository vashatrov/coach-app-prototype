import Foundation
import Observation
import Core
import Backend

/// Состояние приложения: входы, открытый кабинет, связь с сервером.
/// Работает как веб-версия: читает всё через `ca_get` / `ca_client_get`,
/// слушает сигнал «chg» через Realtime и на всякий случай перечитывает раз в 20 секунд.
@MainActor
@Observable
final class AppModel {
    private(set) var accounts: [Account] = []
    private(set) var currentId: String?
    /// Открытый кабинет. Новый объект на каждый вход, чтобы данные разных входов не смешались.
    private(set) var cabinet: Cabinet?

    @ObservationIgnored private let api: API
    @ObservationIgnored private let store: LocalStore
    @ObservationIgnored private let defaults: UserDefaults
    /// Кто ставит напоминания «Придёте?». В тестах никто.
    @ObservationIgnored private let remind: (Account, [VisitReminder]) -> Void
    @ObservationIgnored private var reminders: [VisitReminder]?
    @ObservationIgnored private var live: LiveSignal?
    @ObservationIgnored private var pollTask: Task<Void, Never>?
    @ObservationIgnored private var generation = 0
    @ObservationIgnored private var refreshing = false

    // Что ответил сервер и что ещё не дошло до него. Экран показывает одно поверх другого.
    @ObservationIgnored private var serverRows: [Row] = []
    @ObservationIgnored private var pending: [(id: UUID, change: Change)] = []
    @ObservationIgnored private var writes: Task<Void, Never>?
    /// Растёт с каждой записью: ответ, прочитанный до записи, показывать уже нельзя.
    @ObservationIgnored private var writeCount = 0
    /// Старые удалённые задания убираем один раз за открытие кабинета.
    @ObservationIgnored private var purged = false

    static let accountsKey = "coachapp.accounts"
    static let currentKey = "coachapp.current"

    init(api: API = API(), defaults: UserDefaults = .standard,
         remind: @escaping (Account, [VisitReminder]) -> Void = { _, _ in }) {
        self.remind = remind
        self.api = api
        self.defaults = defaults
        store = LocalStore(defaults: defaults)
        if let data = defaults.data(forKey: Self.accountsKey),
           let list = try? JSONDecoder().decode([Account].self, from: data) {
            accounts = list
        }
        currentId = defaults.string(forKey: Self.currentKey)
        if current == nil { currentId = accounts.first?.id }
        openCabinet()
    }

    var current: Account? { accounts.first { $0.id == currentId } }

    private func openCabinet() {
        pending = []
        reminders = nil
        purged = false
        writes = nil
        writeCount += 1
        guard let a = current else {
            serverRows = []
            cabinet = nil
            return
        }
        let cached = SnapshotCache.read(a)
        serverRows = cached?.rows ?? []
        let c = Cabinet(account: a, feed: store.feed(a), hidden: store.hidden(a), celebrated: store.celebrated(a))
        if let cached {
            c.snapshot = .from(rows: cached.rows, role: a.role, clientId: a.clientId)
            c.snapshot.links = cached.links
        }
        let store = self.store
        c.actions.send = { [weak self] in self?.send($0) }
        // Экран, который потянули вниз, может отменить свою задачу при перерисовке: чтение от этого не прерываем.
        c.actions.refresh = { [weak self] in await Task { await self?.refresh() }.value }
        c.actions.invite = { [weak self] in try await self?.invite($0) ?? "" }
        c.actions.storeFeed = { store.save($0, for: a) }
        c.actions.storeHidden = { store.save($0, for: a) }
        c.actions.storeCelebrated = { store.save(celebrated: $0, for: a) }
        c.actions.photo = { [api] in try await api.photo(a, id: $0) }
        cabinet = c
    }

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
        refreshing = false
        if let live {
            Task { await live.stop() }
        }
        live = nil
    }

    func refresh() async {
        // Пока записи не дошли до сервера, читать рано: после них обновимся сами.
        guard let cabinet, !refreshing, pending.isEmpty else { return }
        let a = cabinet.account
        refreshing = true
        generation += 1
        let my = generation, writesBefore = writeCount
        defer { if my == generation { refreshing = false } }
        if case .idle = cabinet.sync { cabinet.sync = .loading }
        do {
            let (rows, links) = try await api.load(a)
            guard my == generation, writesBefore == writeCount else { return }
            if a.role == .client && !rows.contains(where: { $0.kind == "client" }) {
                cabinet.snapshot = SpaceSnapshot()
                cabinet.sync = .failed("Приглашение больше не действует. Попросите у коуча новое")
                return
            }
            serverRows = rows
            show(links: links)
            cabinet.sync = .ok
            var feed = cabinet.feed
            feed.sync(cabinet.snapshot)
            if feed != cabinet.feed {
                cabinet.feed = feed
                store.save(feed, for: a)
            }
            updateReminders()
            SnapshotCache.write(rows: rows, links: links, for: a)
            rememberNames(for: a, from: cabinet.snapshot)
            await live?.listen(to: a.channels(links: links)) { [weak self] in
                Task { await self?.refresh() }
            }
            if my == generation { purgeTrash() }
        } catch {
            guard my == generation else { return }
            cabinet.sync = .failed((error as? LocalizedError)?.errorDescription ?? "Нет связи с сервером")
        }
    }

    /// Собрать снимок: ответ сервера плюс записи, которые ещё в пути.
    private func show(links: [String: String]? = nil) {
        guard let cabinet else { return }
        let a = cabinet.account
        cabinet.now = Date()
        var s = SpaceSnapshot.from(rows: serverRows.applying(pending.map(\.change)), role: a.role, clientId: a.clientId)
        s.links = links ?? cabinet.snapshot.links
        if s != cabinet.snapshot { cabinet.snapshot = s }
    }

    /// Задания, которые пролежали в корзине 30 дней, исчезают насовсем (`purgeTrash` в app.js).
    private func purgeTrash() {
        guard let cabinet, !purged else { return }
        purged = true
        let old = Rules(cabinet.snapshot).expiredTrash()
        if !old.isEmpty { send(old.map { .delete(id: $0.id) }) }
    }

    private func updateReminders() {
        guard let cabinet, cabinet.account.role == .client else { return }
        let plan = VisitReminder.plan(cabinet.snapshot, now: Date())
        guard plan != reminders else { return }
        reminders = plan
        remind(cabinet.account, plan)
    }

    // MARK: запись

    /// Экран меняется сразу, запись уходит на сервер по очереди.
    /// Если не дошла, возвращаем как было и говорим об этом.
    private func send(_ changes: [Change]) {
        guard let cabinet else { return }
        let items = changes.map { (id: UUID(), change: $0) }
        pending += items
        writeCount += 1
        show()
        let previous = writes
        writes = Task { [weak self, api] in
            await previous?.value
            for item in items {
                var failed = false
                do {
                    try await api.send(item.change, for: cabinet.account)
                } catch {
                    failed = true
                }
                guard let self, self.cabinet === cabinet else { continue }
                self.pending.removeAll { $0.id == item.id }
                if failed {
                    cabinet.notice = Notice("Не сохранилось. Проверьте интернет или VPN", isError: true)
                } else {
                    self.serverRows = self.serverRows.applying([item.change])
                }
                self.show()
            }
            guard let self, self.cabinet === cabinet, self.pending.isEmpty else { return }
            await self.live?.notify()
            self.restartRefresh()
            await self.refresh()
        }
    }

    /// Чтение, начатое до записи, уже устарело: его ответ отбросим и прочитаем заново.
    private func restartRefresh() {
        generation += 1
        refreshing = false
    }

    private func invite(_ clientId: String) async throws -> String {
        guard let cabinet else { return "" }
        // Нового клиента сервер должен узнать раньше, чем мы попросим для него ссылку.
        await writes?.value
        guard cabinet.snapshot.client(clientId) != nil else { throw BackendError.notFound("Клиент не сохранился") }
        let code = try await api.invite(cabinet.account, clientId: clientId)
        cabinet.snapshot.links[clientId] = code
        await live?.listen(to: cabinet.account.channels(links: cabinet.snapshot.links)) { [weak self] in
            Task { await self?.refresh() }
        }
        return code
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
        openCabinet()
        save()
        start()
    }

    func signOut(_ account: Account) {
        accounts.removeAll { $0.id == account.id }
        SnapshotCache.remove(account)
        store.remove(account)
        if account.role == .client { remind(account, []) }
        if account.id == currentId {
            stop()
            currentId = nil
            openCabinet()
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

    static func read(_ a: Account) -> Stored? {
        guard let url = url(for: a), let data = try? Data(contentsOf: url) else { return nil }
        return try? JSONDecoder().decode(Stored.self, from: data)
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

/// Что хранится только на этом телефоне: лента «Что нового», скрытые подсказки и показанные поздравления. У каждого входа своё.
struct LocalStore {
    let defaults: UserDefaults

    private func feedKey(_ a: Account) -> String { "coachapp.feed.\(a.code)" }
    private func hiddenKey(_ a: Account) -> String { "coachapp.hidden.\(a.code)" }

    func feed(_ a: Account) -> Feed {
        defaults.data(forKey: feedKey(a)).flatMap { try? JSONDecoder().decode(Feed.self, from: $0) } ?? Feed()
    }
    func save(_ feed: Feed, for a: Account) {
        if let data = try? JSONEncoder().encode(feed) { defaults.set(data, forKey: feedKey(a)) }
    }
    func hidden(_ a: Account) -> Set<String> { Set(defaults.stringArray(forKey: hiddenKey(a)) ?? []) }
    func save(_ hidden: Set<String>, for a: Account) { defaults.set(hidden.sorted(), forKey: hiddenKey(a)) }
    private func celebratedKey(_ a: Account) -> String { "coachapp.celebrated.\(a.code)" }
    func celebrated(_ a: Account) -> [String: String] {
        defaults.dictionary(forKey: celebratedKey(a)) as? [String: String] ?? [:]
    }
    func save(celebrated: [String: String], for a: Account) { defaults.set(celebrated, forKey: celebratedKey(a)) }
    func remove(_ a: Account) {
        defaults.removeObject(forKey: feedKey(a))
        defaults.removeObject(forKey: hiddenKey(a))
        defaults.removeObject(forKey: celebratedKey(a))
    }
}
