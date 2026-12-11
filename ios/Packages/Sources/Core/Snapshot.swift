import Foundation

public struct ClientInfo: Identifiable, Hashable, Sendable {
    public let id: String
    public var name: String
    public var archived: Bool
    public var contact: String
    public var every: Int?

    public init(id: String, name: String, archived: Bool = false, contact: String = "", every: Int? = nil) {
        self.id = id
        self.name = name
        self.archived = archived
        self.contact = contact
        self.every = every
    }

    public var firstName: String { name.split(separator: " ").first.map(String.init) ?? name }
}

public enum SessionStatus: String, Sendable {
    case pending, confirmed, declined, cancelled
}

public struct SessionInfo: Identifiable, Hashable, Sendable {
    public let id: String
    public var clientId: String
    public var date: Date
    public var duration: Int
    public var status: SessionStatus
    /// Кто должен ответить на запрос: коуч или клиент.
    public var waitingFor: Role
    public var online: Bool

    public init(id: String, clientId: String, date: Date, duration: Int = 60,
                status: SessionStatus = .confirmed, waitingFor: Role = .coach, online: Bool = true) {
        self.id = id
        self.clientId = clientId
        self.date = date
        self.duration = duration
        self.status = status
        self.waitingFor = waitingFor
        self.online = online
    }

    public var end: Date { date.addingTimeInterval(TimeInterval(duration * 60)) }
    public var isActive: Bool { status == .pending || status == .confirmed }
}

/// Всё, что приложение знает о кабинете после чтения с сервера.
/// В пакете iOS-1 читаем клиентов, сессии и имя коуча; остальное добавится в следующих пакетах.
public struct SpaceSnapshot: Equatable, Sendable {
    public var coachName: String = ""
    public var clients: [ClientInfo] = []
    public var sessions: [SessionInfo] = []
    /// id клиента → код приглашения (только у коуча).
    public var links: [String: String] = [:]

    public init() {}

    public static func from(rows: [Row], role: Role, clientId: String?) -> SpaceSnapshot {
        var s = SpaceSnapshot()
        for r in rows where r.kind == "client" {
            s.clients.append(ClientInfo(
                id: r.id,
                name: r["name"].string.flatMap { $0.isEmpty ? nil : $0 } ?? "Без имени",
                archived: r["archived"].truthy,
                contact: r["contact"].string ?? "",
                every: r["every"].int
            ))
        }
        let ids = Set(s.clients.map(\.id))
        for r in rows {
            switch r.kind {
            case "profile":
                s.coachName = r["coachName"].string ?? ""
            case "session":
                guard let cid = r["cid"].string, ids.contains(cid),
                      let date = DateParse.parse(r["date"].string) else { continue }
                s.sessions.append(SessionInfo(
                    id: r.id,
                    clientId: cid,
                    date: date,
                    duration: r["dur"].int ?? 60,
                    status: SessionStatus(rawValue: r["status"].string ?? "") ?? .confirmed,
                    waitingFor: r["wait"].string == "client" ? .client : .coach,
                    online: r["fmt"].string != "offline"
                ))
            default:
                break
            }
        }
        s.clients.sort { $0.name.localizedCompare($1.name) == .orderedAscending }
        s.sessions.sort { $0.date < $1.date }
        if role == .client {
            let keep = s.clients.filter { $0.id == clientId || s.clients.count == 1 }
            s.clients = keep
            let kept = Set(keep.map(\.id))
            s.sessions = s.sessions.filter { kept.contains($0.clientId) }
        }
        return s
    }

    public func client(_ id: String) -> ClientInfo? { clients.first { $0.id == id } }
    public var activeClients: [ClientInfo] { clients.filter { !$0.archived } }
    public var archivedClients: [ClientInfo] { clients.filter(\.archived) }

    /// Ближайшие активные сессии, которые ещё не закончились.
    public func upcoming(after now: Date = Date(), clientId: String? = nil) -> [SessionInfo] {
        sessions.filter { $0.isActive && $0.end > now && (clientId == nil || $0.clientId == clientId) }
    }

    /// Запросы на запись, которые ждут ответа от этой стороны.
    public func requests(waitingFor role: Role, after now: Date = Date()) -> [SessionInfo] {
        sessions.filter { $0.status == .pending && $0.waitingFor == role && $0.end > now }
    }
}

/// Состояние связи с сервером для плашки вверху экрана.
public enum SyncState: Equatable, Sendable {
    case idle
    case loading
    case ok
    case failed(String)
}
