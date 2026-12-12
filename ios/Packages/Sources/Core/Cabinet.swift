import Foundation
import Observation

/// Короткое сообщение внизу экрана после действия.
public struct Notice: Equatable, Sendable {
    public let id = UUID()
    public let text: String
    public let isError: Bool
    public let undo: [Change]

    public init(_ text: String, isError: Bool = false, undo: [Change] = []) {
        self.text = text
        self.isError = isError
        self.undo = undo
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

    public init(account: Account, snapshot: SpaceSnapshot = .init(), feed: Feed = .init(), hidden: Set<String> = []) {
        self.account = account
        self.snapshot = snapshot
        self.feed = feed
        self.hidden = hidden
    }

    public var rules: Rules { Rules(snapshot, now: now, hidden: hidden) }
    public var coachName: String { snapshot.coachName.isEmpty ? (account.role == .coach ? account.name : account.coachName) : snapshot.coachName }
    /// Клиент, под которым вошли.
    public var me: Client? { account.role == .client ? snapshot.clients.first : nil }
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

    public func markRead(where match: (FeedEvent) -> Bool = { _ in true }) {
        // Меняем, только если есть что: иначе экран перерисовывался бы зря.
        guard feed.events.contains(where: { !$0.isRead && match($0) }) else { return }
        feed.markRead(where: match)
        actions.storeFeed(feed)
    }

    public func refresh() async { await actions.refresh() }
}
