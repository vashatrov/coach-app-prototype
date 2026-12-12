import Foundation

/// Всё, что приложение знает о кабинете после чтения с сервера (`fromRows` в app.js).
public struct SpaceSnapshot: Equatable, Sendable {
    public var role: Role = .coach
    public var profile = CoachProfile()
    public var clients: [Client] = []
    public var sessions: [Session] = []
    /// Занятое время других клиентов (видит только клиент).
    public var busy: [BusySlot] = []
    public var tasks: [TaskItem] = []
    public var trash: [TaskItem] = []
    public var goals: [Goal] = []
    public var notes: [Note] = []
    public var diary: [DiaryEntry] = []
    public var feedback: [Feedback] = []
    public var intakes: [Intake] = []
    public var photos: [TaskPhoto] = []
    public var days: [DaySchedule] = []
    /// id клиента → код приглашения (только у коуча).
    public var links: [String: String] = [:]
    /// false, пока с сервера или из кэша ничего не пришло.
    public var isLoaded = false

    public init() {}

    public var coachName: String { profile.coachName }

    public static func from(rows: [Row], role: Role, clientId: String?, now: Date = Date()) -> SpaceSnapshot {
        var s = SpaceSnapshot()
        s.role = role
        s.isLoaded = true
        s.clients = rows.filter { $0.kind == "client" }.map(Client.init(row:))
        if role == .client {
            s.clients = s.clients.filter { $0.id == clientId || s.clients.count == 1 }
        }
        let ids = Set(s.clients.map(\.id))
        func known(_ r: Row) -> Bool { r["cid"].string.map(ids.contains) ?? false }

        for r in rows {
            switch r.kind {
            case "profile":
                s.profile = CoachProfile(row: r)
            case "day":
                if let d = DaySchedule(row: r) { s.days.append(d) }
            case "session":
                if known(r) {
                    if let x = Session(row: r) { s.sessions.append(x) }
                } else if let date = DateParse.parse(r["date"].string) {
                    s.busy.append(BusySlot(date: date, duration: r["dur"].int ?? 60,
                                           status: SessionStatus(rawValue: r["status"].string ?? "") ?? .confirmed))
                }
            case "note":
                // Свободная заметка коуча может быть без клиента.
                s.notes.append(Note(row: r, role: role))
            case "pnote", "snote", "csnote":
                s.notes.append(Note(row: r, role: role))
            case "goal" where known(r):
                if let g = Goal(row: r, now: now) { s.goals.append(g) }
            case "task" where known(r):
                guard let t = TaskItem(row: r) else { break }
                if t.deletedAt == nil {
                    s.tasks.append(t)
                } else if role == .coach || t.createdBy == .client {
                    s.trash.append(t)
                }
            case "intake" where known(r):
                if let x = Intake(row: r) { s.intakes.append(x) }
            case "fb" where known(r):
                if let x = Feedback(row: r) { s.feedback.append(x) }
            case "diary" where known(r):
                if let x = DiaryEntry(row: r) { s.diary.append(x) }
            case "img" where known(r):
                if let x = TaskPhoto(row: r) { s.photos.append(x) }
            default:
                break
            }
        }
        s.clients.sort { $0.name.localizedCompare($1.name) == .orderedAscending }
        s.sessions.sort { $0.date < $1.date }
        s.tasks.sort { ($0.order, $0.id) < ($1.order, $1.id) }
        s.goals.sort { ($0.order, $0.id) < ($1.order, $1.id) }
        s.attachOldTasks(now: now)
        return s
    }

    /// Старые задания без поля `sid` привязываем к последней сессии перед созданием (`normC` в app.js).
    private mutating func attachOldTasks(now: Date) {
        func attached(_ t: TaskItem) -> TaskItem {
            guard t.raw["sid"] == nil else { return t }
            var t = t
            let created = t.order > 1e12 ? min(Date(timeIntervalSince1970: t.order / 1000), now) : now
            let past = sessions.filter { $0.clientId == t.clientId && $0.isPast(now) }
            t.sessionId = (past.last { $0.end <= created } ?? past.last)?.id
            return t
        }
        tasks = tasks.map(attached)
        trash = trash.map(attached)
    }

    public func client(_ id: String) -> Client? { clients.first { $0.id == id } }
    public func session(_ id: String?) -> Session? { id.flatMap { id in sessions.first { $0.id == id } } }
    public func task(_ id: String) -> TaskItem? { tasks.first { $0.id == id } }
    public func photos(of taskId: String) -> [TaskPhoto] {
        photos.filter { $0.taskId == taskId }.sorted { ($0.at ?? .distantPast, $0.id) < ($1.at ?? .distantPast, $1.id) }
    }
    public func goal(_ id: String?) -> Goal? { id.flatMap { id in goals.first { $0.id == id } } }
    public func sessions(of clientId: String) -> [Session] { sessions.filter { $0.clientId == clientId } }
    public func tasks(of clientId: String) -> [TaskItem] { tasks.filter { $0.clientId == clientId } }
    public func goals(of clientId: String) -> [Goal] { goals.filter { $0.clientId == clientId } }
    public func intake(of clientId: String) -> Intake? { intakes.first { $0.clientId == clientId } }
    public func review(of clientId: String) -> Feedback? { feedback.first { $0.clientId == clientId && $0.sessionId == nil } }
    public func about(_ clientId: String) -> Note? { notes.first { $0.kind == .aboutClient && $0.clientId == clientId } }
    public func note(_ kind: NoteKind, session id: String) -> Note? { notes.first { $0.kind == kind && $0.sessionId == id } }

    public var activeClients: [Client] { clients.filter { !$0.isArchived } }
    public var archivedClients: [Client] { clients.filter(\.isArchived) }

    /// Ближайшие активные сессии, которые ещё не закончились.
    public func upcoming(after now: Date = Date(), clientId: String? = nil) -> [Session] {
        sessions.filter { $0.isActive && $0.end > now && (clientId == nil || $0.clientId == clientId) }
    }

    /// Запросы на запись, которые ждут ответа от этой стороны.
    public func requests(waitingFor role: Role, after now: Date = Date()) -> [Session] {
        sessions.filter { $0.status == .pending && $0.waitingFor == role && $0.date > now }
    }
}

/// Состояние связи с сервером для плашки вверху экрана.
public enum SyncState: Equatable, Sendable {
    case idle
    case loading
    case ok
    case failed(String)
}
