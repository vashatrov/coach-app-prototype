import Foundation
import Observation

/// Короткое сообщение внизу экрана после действия.
public struct Notice: Equatable, Sendable {
    public let id = UUID()
    public let text: String
    public let isError: Bool
    public let undo: [Change]
    public let undoTitle: String

    public init(_ text: String, isError: Bool = false, undo: [Change] = [], undoTitle: String = "Отменить") {
        self.text = text
        self.isError = isError
        self.undo = undo
        self.undoTitle = undoTitle
    }
}

/// Открытый кабинет: то, что читают экраны, и действия, которые они могут попросить.
/// Экраны не знают о сервере; чем выполнять действия, решает AppFeature.
@MainActor
@Observable
public final class Cabinet {
    public struct Actions {
        public var send: ([Change]) -> Void = { _ in }
        public var refresh: () async -> Void = {}
        public var invite: (_ clientId: String) async throws -> String = { _ in "" }
        public var storeFeed: (Feed) -> Void = { _ in }
        public var storeHidden: (Set<String>) -> Void = { _ in }
        public var storeCelebrated: ([String: String]) -> Void = { _ in }
        /// Полное фото к заданию (`data:image/…`).
        public var photo: (_ id: String) async throws -> String = { _ in "" }
        public init() {}
    }

    public let account: Account
    public var snapshot: SpaceSnapshot
    public var sync: SyncState = .idle
    public var feed: Feed
    public var hidden: Set<String>
    public var notice: Notice?
    /// «Сейчас» для правил; обновляется при каждом чтении с сервера.
    public var now = Date()
    @ObservationIgnored public var actions = Actions()

    // Задания и цели, действия в TaskFlow.swift.
    /// Отмеченное задание остаётся на месте, пока не сменили экран.
    public var keep: [String: Bool] = [:]
    public var celebration: Celebration?
    /// Искры у галочки этого задания или цели.
    public var sparks: Sparks?
    /// Клиент отметил цель достигнутой: открываем лист «Что помогло, что мешало».
    public var reflecting: GoalRef?
    /// С чем уже поздравили: «роль:клиент:сессия» → id заданий.
    @ObservationIgnored public private(set) var celebrated: [String: String]
    /// Отзыв, который клиент пишет: не пропадает, если закрыть экран.
    public var reviewDraft: ReviewDraft?
    @ObservationIgnored private var fullPhotos: [String: String] = [:]

    public init(account: Account, snapshot: SpaceSnapshot = .init(), feed: Feed = .init(), hidden: Set<String> = [],
                celebrated: [String: String] = [:]) {
        self.account = account
        self.snapshot = snapshot
        self.feed = feed
        self.hidden = hidden
        self.celebrated = celebrated
    }

    public var rules: Rules { Rules(snapshot, now: now, hidden: hidden, keep: keep) }
    public var coachName: String { snapshot.coachName.isEmpty ? (account.role == .coach ? account.name : account.coachName) : snapshot.coachName }
    /// Клиент, под которым вошли.
    public var me: Client? { account.role == .client ? snapshot.clients.first : nil }
    public var myPhoto: String { account.role == .coach ? snapshot.profile.photo : me?.photo ?? "" }
    public var myName: String { account.role == .coach ? coachName : me?.name ?? account.name }

    public func perform(_ change: Change, notice text: String? = nil, undo: Change? = nil) {
        perform([change], notice: text, undo: undo.map { [$0] } ?? [])
    }

    public func perform(_ changes: [Change], notice text: String? = nil, undo: [Change] = []) {
        if !changes.isEmpty { actions.send(changes) }
        if let text { notice = Notice(text, undo: undo) }
    }

    public func undo(_ n: Notice) {
        notice = nil
        actions.send(n.undo)
    }

    public func hide(_ key: String) {
        hidden.insert(key)
        actions.storeHidden(hidden)
    }

    /// true, если с этим набором заданий ещё не поздравляли.
    func markCelebrated(_ c: Rules.Completion) -> Bool {
        guard celebrated[c.key] != c.signature else { return false }
        celebrated[c.key] = c.signature
        actions.storeCelebrated(celebrated)
        return true
    }

    /// Полное фото: с сервера один раз, дальше из памяти.
    public func photo(_ id: String) async throws -> String {
        if let ready = fullPhotos[id] { return ready }
        let data = try await actions.photo(id)
        if !data.isEmpty { fullPhotos[id] = data }
        return data
    }

    public func isNew(_ targetId: String) -> Bool { feed.events.contains { !$0.isRead && $0.targetId == targetId } }

    public func markRead(where match: (FeedEvent) -> Bool = { _ in true }) {
        // Меняем, только если есть что: иначе экран перерисовывался бы зря.
        guard feed.events.contains(where: { !$0.isRead && match($0) }) else { return }
        feed.markRead(where: match)
        actions.storeFeed(feed)
    }

    public func refresh() async { await actions.refresh() }
}
