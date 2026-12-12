import Foundation

// Модели кабинета. Каждая хранит исходный JSON (`raw`), а `data` собирает
// JSON для записи: те же поля и id, что `ser()` в app.js, поверх исходных.

// MARK: Клиент и пакеты

public struct Client: Identifiable, Hashable, Sendable {
    public let id: String
    public var name: String
    public var archivedAt: Date?
    public var contact: String
    /// Часовой пояс, например `Europe/Moscow`.
    public var timeZone: String
    /// Частота встреч в днях: 7, 14, 28, 0 («по договорённости») или nil («не задана»).
    public var every: Int?
    public var packages: [SessionPackage]
    /// Когда коуч попросил отзыв.
    public var reviewRequestedAt: Date?
    /// Фото профиля: `data:image/…` или пусто. Ставит сам клиент.
    public var photo = ""
    public var raw: JSONValue

    public init(id: String, name: String, archivedAt: Date? = nil, contact: String = "", timeZone: String = "",
                every: Int? = nil, packages: [SessionPackage] = [], reviewRequestedAt: Date? = nil, raw: JSONValue = [:]) {
        self.id = id
        self.name = name
        self.archivedAt = archivedAt
        self.contact = contact
        self.timeZone = timeZone
        self.every = every
        self.packages = packages
        self.reviewRequestedAt = reviewRequestedAt
        self.raw = raw
    }

    init(row r: Row) {
        self.init(
            id: r.id,
            name: r["name"].nonEmpty ?? "Без имени",
            archivedAt: r["archived"].truthy ? DateParse.parse(r["archived"].string) ?? .distantPast : nil,
            contact: r["contact"].string ?? "",
            timeZone: r["tz"].string ?? "",
            every: r["every"].int,
            packages: (r["pkgs"].array ?? []).compactMap(SessionPackage.init(json:)),
            reviewRequestedAt: DateParse.parse(r["rq"].string),
            raw: r.data ?? [:]
        )
        photo = r["ava"].string ?? ""
    }

    public var isArchived: Bool { archivedAt != nil }
    public var firstName: String { name.split(separator: " ").first.map(String.init) ?? name }

    public var data: JSONValue {
        raw.setting([
            "name": .string(name),
            "archived": .date(archivedAt, keeping: raw["archived"]),
            "every": every.map { .number(Double($0)) } ?? .null,
            "ava": .string(photo),
            "contact": .string(contact),
            "tz": .string(timeZone),
            "rq": .date(reviewRequestedAt, keeping: raw["rq"]),
            "pkgs": .array(packages.map(\.data)),
        ])
    }
    public var change: Change { .put(id: id, kind: "client", data: data) }
}

public struct SessionPackage: Identifiable, Hashable, Sendable {
    public let id: String
    public var name: String
    public var count: Int
    public var price: Double
    /// День начала, `yyyy-MM-dd`.
    public var start: String
    public var paid: Bool
    public var paidAt: Date?
    public var raw: JSONValue

    public static let counts = 2...50

    /// Новый пакет.
    public init(id: String = "pk-" + NewId.make(), name: String = "", count: Int, duration: Int, price: Double,
                start: String, paid: Bool, now: Date = Date()) {
        self.id = id
        self.name = name
        self.count = count
        self.price = price
        self.start = start
        self.paid = paid
        paidAt = paid ? now : nil
        raw = ["id": .string(id), "name": .string(name), "n": .number(Double(count)), "dur": .number(Double(duration)),
               "price": .number(price), "at": .string(start)]
    }

    init?(json: JSONValue) {
        guard let id = json["id"]?.string else { return nil }
        self.id = id
        name = json["name"]?.string ?? ""
        count = json["n"]?.int ?? 0
        price = json["price"]?.double ?? 0
        start = json["at"]?.string ?? ""
        paid = json["paid"]?.truthy ?? false
        paidAt = DateParse.parse(json["paidAt"]?.string)
        raw = json
    }

    public var title: String {
        name.isEmpty ? "Пакет из \(count) \(Fmt.plural(count, "сессии", "сессий", "сессий"))" : name
    }

    var data: JSONValue {
        raw.setting(["paid": .bool(paid), "paidAt": .date(paidAt, keeping: raw["paidAt"])])
    }
}

// MARK: Сессия

public enum SessionStatus: String, Sendable {
    case pending, confirmed, declined, cancelled
}

public enum Payment: Hashable, Sendable {
    case paid, unpaid, free

    init?(_ json: JSONValue?) {
        switch json {
        case .bool(true): self = .paid
        case .bool(false): self = .unpaid
        case .string("free"): self = .free
        default: return nil
        }
    }
    var json: JSONValue {
        switch self {
        case .paid: return true
        case .unpaid: return false
        case .free: return "free"
        }
    }
}

public struct Session: Identifiable, Hashable, Sendable {
    public let id: String
    public var clientId: String
    public var date: Date
    public var duration: Int
    public var status: SessionStatus
    /// Кто должен ответить на запрос: коуч или клиент.
    public var waitingFor: Role
    public var online: Bool
    public var createdBy: Role
    public var late: Bool
    public var noShow: Bool
    /// Статус до отмены.
    public var was: String?
    public var movedFrom: Date?
    /// Комментарий клиента и «что подготовить» от коуча.
    public var comment: String
    public var preparation: String
    /// Реакции коуча на комментарий клиента.
    public var commentReactions: [String] = []
    public var declinedBy: String?
    public var visit: Date?
    public var reason: String
    public var payment: Payment?
    public var paidAt: Date?
    /// Не списывать с пакета.
    public var outsidePackage: Bool
    /// Время прошедшей сессии исправлено: каким оно было сначала и когда поправили.
    public var editedFrom: Date?
    public var editedAt: Date?
    public var raw: JSONValue

    public init(id: String, clientId: String, date: Date, duration: Int = 60,
                status: SessionStatus = .confirmed, waitingFor: Role = .coach, online: Bool = true,
                createdBy: Role = .client, raw: JSONValue = [:]) {
        self.id = id
        self.clientId = clientId
        self.date = date
        self.duration = duration
        self.status = status
        self.waitingFor = waitingFor
        self.online = online
        self.createdBy = createdBy
        late = false
        noShow = false
        was = nil
        movedFrom = nil
        comment = ""
        preparation = ""
        declinedBy = nil
        visit = nil
        reason = ""
        payment = nil
        paidAt = nil
        outsidePackage = false
        editedFrom = nil
        editedAt = nil
        self.raw = raw
    }

    init?(row r: Row) {
        guard let cid = r["cid"].string, let date = DateParse.parse(r["date"].string) else { return nil }
        let minutes = r["dur"].int ?? 0
        self.init(id: r.id, clientId: cid, date: date, duration: minutes > 0 ? minutes : 60,
                  status: SessionStatus(rawValue: r["status"].string ?? "") ?? .confirmed,
                  waitingFor: r["wait"].string == "client" ? .client : .coach,
                  online: r["fmt"].string != "offline",
                  createdBy: r["by"].string == "coach" ? .coach : .client,
                  raw: r.data ?? [:])
        late = r["late"].truthy
        noShow = r["noshow"].truthy
        was = r["was"].nonEmpty
        movedFrom = DateParse.parse(r["movedFrom"].string)
        comment = r["comment"].string ?? ""
        preparation = r["ccomment"].string ?? ""
        commentReactions = r["crx"].stringList
        declinedBy = r["declinedBy"].nonEmpty
        visit = DateParse.parse(r["visit"].string)
        reason = r["reason"].string ?? ""
        payment = Payment(r["paid"])
        paidAt = DateParse.parse(r["paidAt"].string)
        outsidePackage = r["nopkg"].truthy
        editedFrom = DateParse.parse(r["edited"]["from"]?.string)
        editedAt = DateParse.parse(r["edited"]["at"]?.string)
    }

    public var end: Date { date.addingTimeInterval(TimeInterval(duration * 60)) }
    public var isActive: Bool { status == .pending || status == .confirmed }
    public var waitsClient: Bool { status == .pending && waitingFor == .client }
    public var place: String { online ? "Онлайн" : "Очно" }
    public func isPast(_ now: Date) -> Bool { status == .confirmed && end <= now }

    public var data: JSONValue {
        raw.setting([
            "cid": .string(clientId),
            "date": .date(date, keeping: raw["date"]),
            "dur": .number(Double(duration)),
            "status": .string(status.rawValue),
            "late": late ? true : nil,
            "noshow": noShow ? true : nil,
            "movedFrom": movedFrom.map { .date($0, keeping: raw["movedFrom"]) },
            "was": was.map(JSONValue.string),
            "comment": .string(comment),
            "ccomment": .string(preparation),
            "crx": commentReactions.isEmpty && raw["crx"] == nil ? nil : .strings(commentReactions),
            "by": .string(createdBy.rawValue),
            "wait": .string(waitingFor.rawValue),
            "declinedBy": declinedBy.map(JSONValue.string),
            "visit": visit.map { .date($0, keeping: raw["visit"]) },
            "fmt": online ? "online" : "offline",
            "reason": reason.isEmpty ? nil : .string(reason),
            "paid": payment?.json,
            "paidAt": payment == nil ? nil : .date(paidAt, keeping: raw["paidAt"]),
            "nopkg": outsidePackage ? true : nil,
            "edited": editedAt == nil ? raw["edited"] : (raw["edited"] ?? [:]).setting([
                "from": .date(editedFrom, keeping: raw["edited"]?["from"]),
                "at": .date(editedAt, keeping: raw["edited"]?["at"]),
            ]),
        ])
    }
    public var change: Change { .put(id: id, kind: "session", data: data) }
}

/// Занятое время других клиентов: клиент видит только «когда», без имён.
public struct BusySlot: Hashable, Sendable {
    public var date: Date
    public var duration: Int
    public var status: SessionStatus
    public var isActive: Bool { status == .pending || status == .confirmed }
}

// MARK: Задания и цели

public struct TaskStep: Identifiable, Hashable, Sendable {
    public let id: String
    public var text: String
    public var done: Bool
    public var by: String?
    public var raw: JSONValue

    /// Новый шаг.
    public init(text: String, by role: Role, id: String = NewId.make()) {
        self.id = id
        self.text = text
        done = false
        by = role.rawValue
        raw = ["id": .string(id), "by": .string(role.rawValue)]
    }

    init(json: JSONValue, index: Int) {
        id = json["id"]?.string ?? "step-\(index)"
        text = json["t"]?.string ?? ""
        done = json["done"]?.truthy ?? false
        by = json["by"]?.string
        raw = json
    }
    var data: JSONValue { raw.setting(["t": .string(text), "done": .bool(done)]) }
}

public struct TaskItem: Identifiable, Hashable, Sendable {
    public let id: String
    public var clientId: String
    public var title: String
    public var done: Bool
    public var comment: String
    public var coachComment: String
    public var order: Double
    public var createdBy: Role
    /// После какой сессии задано.
    public var sessionId: String?
    public var goalId: String?
    public var deadline: String?
    public var steps: [TaskStep]
    /// Когда меняли шаги и отметку: сервер оставляет более позднее.
    public var stepsAt: Date?
    public var doneAt: Date?
    public var doneBy: String?
    public var reactions: [String]
    public var deletedAt: Date?
    public var raw: JSONValue

    /// Новое задание.
    public init(title: String, clientId: String, by role: Role, sessionId: String? = nil, goalId: String? = nil,
                deadline: String? = nil, id: String = NewId.make(), now: Date = Date()) {
        self.id = id
        self.clientId = clientId
        self.title = title
        done = false
        comment = ""
        coachComment = ""
        order = (now.timeIntervalSince1970 * 1000).rounded()
        createdBy = role
        self.sessionId = sessionId
        self.goalId = goalId
        self.deadline = deadline
        steps = []
        reactions = []
        raw = [:]
    }

    init?(row r: Row) {
        guard let cid = r["cid"].string else { return nil }
        id = r.id
        clientId = cid
        title = r["title"].string ?? ""
        done = r["done"].truthy
        comment = r["comment"].string ?? ""
        coachComment = r["coachComment"].string ?? ""
        order = r["ord"].double ?? 0
        createdBy = r["by"].string == "client" ? .client : .coach
        sessionId = r["sid"].nonEmpty
        goalId = r["goal"].nonEmpty
        deadline = r["deadline"].nonEmpty
        steps = (r["steps"].array ?? []).enumerated().map { TaskStep(json: $1, index: $0) }
        stepsAt = DateParse.stamp(r["stepsAt"].string)
        doneAt = DateParse.parse(r["doneAt"].string)
        doneBy = r["doneBy"].nonEmpty
        reactions = r["rx"].stringList
        deletedAt = r["deleted"].truthy ? DateParse.parse(r["deleted"].string) ?? .distantPast : nil
        raw = r.data ?? [:]
    }

    public var stepsDone: Int { steps.filter(\.done).count }

    public var data: JSONValue {
        raw.setting([
            "cid": .string(clientId), "title": .string(title), "done": .bool(done),
            "comment": .string(comment), "coachComment": .string(coachComment), "ord": .number(order),
            "by": .string(createdBy.rawValue), "deleted": .date(deletedAt, keeping: raw["deleted"]),
            "sid": .text(sessionId), "goal": .text(goalId), "deadline": .text(deadline),
            "steps": .array(steps.map(\.data)), "stepsAt": .date(stepsAt, keeping: raw["stepsAt"]),
            "doneAt": .date(doneAt, keeping: raw["doneAt"]), "doneBy": .text(doneBy), "rx": .strings(reactions),
        ])
    }
    public var change: Change { .put(id: id, kind: "task", data: data) }
}

public enum GoalStatus: String, Sendable {
    case active, done, paused
    public var title: String {
        switch self {
        case .active: return "В работе"
        case .done: return "Достигнута"
        case .paused: return "Отложена"
        }
    }
}

public struct GoalMark: Hashable, Sendable {
    public var at: Date?
    public var value: Int
    public var by: String
    public var raw: JSONValue

    /// Новая самооценка.
    init(_ value: Int, at: Date, sessionId: String?, by role: Role) {
        self.init(json: ["at": .string(DateParse.string(at)), "v": .number(Double(value)), "sid": .text(sessionId),
                         "by": .string(role.rawValue)])
    }

    init(json: JSONValue) {
        at = DateParse.parse(json["at"]?.string)
        value = json["v"]?.int ?? 0
        by = json["by"]?.nonEmpty ?? "client"
        raw = json
    }
}

public struct Goal: Identifiable, Hashable, Sendable {
    public let id: String
    public var clientId: String
    public var title: String
    public var status: GoalStatus
    public var statusAt: Date?
    public var statusBy: String?
    public var deadline: String?
    public var marks: [GoalMark]
    public var marksAt: Date?
    public var doneAt: Date?
    /// «Что помогло, что мешало»: пишет клиент, когда цель достигнута.
    public var summary: String
    public var summaryAt: Date?
    public var archivedAt: Date?
    /// Когда убирали в архив или возвращали.
    public var archiveChangedAt: Date?
    public var archivedBy: String?
    public var order: Double
    public var raw: JSONValue

    /// Новая цель. Ставит только коуч.
    public init(title: String, clientId: String, deadline: String? = nil, id: String = NewId.make(), now: Date = Date()) {
        self.id = id
        self.clientId = clientId
        self.title = title
        status = .active
        self.deadline = deadline
        marks = []
        summary = ""
        order = (now.timeIntervalSince1970 * 1000).rounded()
        raw = [:]
    }

    init?(row r: Row, now: Date) {
        guard let cid = r["cid"].string else { return nil }
        id = r.id
        clientId = cid
        title = r["title"].string ?? ""
        status = GoalStatus(rawValue: r["status"].string ?? "") ?? .active
        statusAt = DateParse.stamp(r["statusAt"].string)
        statusBy = r["statusBy"].nonEmpty
        deadline = r["deadline"].nonEmpty
        if let list = r["marks"].array {
            marks = list.map(GoalMark.init(json:))
        } else if !r["status"].truthy, let history = r["history"].array {
            // Старый формат: просто список оценок, считаем их недельными.
            marks = history.enumerated().map { i, v in
                let at = now.addingTimeInterval(-Double(history.count - 1 - i) * 7 * 86400)
                return GoalMark(json: ["at": .string(DateParse.string(at)), "v": .number(Double(v.int ?? 1)), "by": "client"])
            }
        } else {
            marks = []
        }
        marksAt = DateParse.stamp(r["marksAt"].string)
        doneAt = DateParse.parse(r["doneAt"].string)
        summary = r["refl"].string ?? ""
        summaryAt = DateParse.stamp(r["reflAt"].string)
        archivedAt = r["arch"].truthy ? DateParse.parse(r["arch"].string) ?? .distantPast : nil
        archiveChangedAt = DateParse.stamp(r["archAt"].string)
        archivedBy = r["archBy"].nonEmpty
        order = r["ord"].double ?? 0
        raw = r.data ?? [:]
    }

    public var isArchived: Bool { archivedAt != nil }
    public var lastMark: GoalMark? { marks.last }

    public var data: JSONValue {
        raw.setting([
            "cid": .string(clientId), "title": .string(title), "status": .string(status.rawValue),
            "deadline": .text(deadline), "marks": .array(marks.map(\.raw)), "marksAt": .date(marksAt, keeping: raw["marksAt"]),
            "doneAt": .date(doneAt, keeping: raw["doneAt"]), "statusAt": .date(statusAt, keeping: raw["statusAt"]),
            "statusBy": .text(statusBy), "refl": .string(summary), "reflAt": .date(summaryAt, keeping: raw["reflAt"]),
            "arch": .date(archivedAt, keeping: raw["arch"]), "archAt": .date(archiveChangedAt, keeping: raw["archAt"]),
            "archBy": .text(archivedBy), "ord": .number(order),
        ])
    }
    public var change: Change { .put(id: id, kind: "goal", data: data) }
}

// MARK: Заметки

/// Шесть видов заметок. Вид однозначно задаёт id и kind строки на сервере.
public enum NoteKind: Sendable {
    /// Заметка коуча к сессии «для себя»: `n-<сессия>`, kind note.
    case coachSession
    /// Заметка коуча о клиенте: `nc-<клиент>`, kind note.
    case aboutClient
    /// Свободная заметка коуча: kind note.
    case coachFree
    /// Заметка коуча для клиента: `sn-<сессия>`, kind snote.
    case coachShared
    /// Заметка клиента для коуча: `cs-<сессия>`, kind csnote.
    case clientShared
    /// Заметка клиента к сессии «для себя»: `pn-<сессия>`, kind pnote.
    case clientSession
    /// Свободная заметка клиента: kind pnote.
    case clientFree

    var rowKind: String {
        switch self {
        case .coachSession, .aboutClient, .coachFree: return "note"
        case .coachShared: return "snote"
        case .clientShared: return "csnote"
        case .clientSession, .clientFree: return "pnote"
        }
    }

    /// Начало номера заметки к сессии.
    var prefix: String {
        switch self {
        case .coachSession: return "n-"
        case .aboutClient: return "nc-"
        case .coachShared: return "sn-"
        case .clientShared: return "cs-"
        case .clientSession: return "pn-"
        case .coachFree, .clientFree: return ""
        }
    }

    public static func session(shared: Bool, by role: Role) -> NoteKind {
        role == .coach ? (shared ? .coachShared : .coachSession) : (shared ? .clientShared : .clientSession)
    }
}

public struct Note: Identifiable, Hashable, Sendable {
    public let id: String
    public let kind: NoteKind
    public var clientId: String?
    public var sessionId: String?
    public var title: String
    /// Текст, который видит автор (у общих заметок это черновик).
    public var text: String
    public var at: Date?
    public var sentAt: Date?
    /// То, что отправлено другой стороне.
    public var sharedTitle: String
    public var sharedText: String
    public var reactions: [String]
    public var raw: JSONValue

    init(row r: Row, role: Role) {
        id = r.id
        clientId = r["cid"].nonEmpty
        sessionId = r["sid"].nonEmpty
        title = r["title"].string ?? ""
        text = r["text"].string ?? ""
        at = DateParse.parse(r["at"].string)
        sentAt = DateParse.parse(r["sentAt"].string)
        sharedTitle = r["shTitle"].string ?? ""
        sharedText = r["shText"].string ?? ""
        reactions = r["rx"].stringList
        raw = r.data ?? [:]
        switch r.kind {
        case "snote", "csnote":
            kind = r.kind == "snote" ? .coachShared : .clientShared
            sharedText = text
            text = r["draft"].string ?? text
            at = at ?? sentAt
        case "pnote":
            kind = role == .client && sessionId.map { r.id == "pn-\($0)" } == true ? .clientSession : .clientFree
            if kind == .clientFree { at = at ?? sentAt ?? DateParse.parse(r.updated_at) }
        default:
            if let s = sessionId, r.id == "n-\(s)" {
                kind = .coachSession
            } else if let c = clientId, r.id == "nc-\(c)" {
                kind = .aboutClient
            } else {
                kind = .coachFree
                at = at ?? DateParse.parse(r.updated_at)
            }
        }
    }

    /// Новая заметка о клиенте.
    public static func about(clientId: String) -> Note {
        Note(row: Row(id: "nc-\(clientId)", kind: "note", data: ["cid": .string(clientId)]), role: .coach)
    }

    /// Новая заметка к сессии: для себя или для другой стороны.
    public static func session(_ s: Session, shared: Bool, by role: Role = .coach) -> Note {
        let kind = NoteKind.session(shared: shared, by: role)
        return Note(row: Row(id: kind.prefix + s.id, kind: kind.rowKind,
                             data: ["cid": .string(s.clientId), "sid": .string(s.id)]), role: role)
    }

    /// Новая заметка из раздела «Заметки».
    public static func free(by role: Role, clientId: String?, id: String = NewId.make(), now: Date = Date()) -> Note {
        var n = Note(row: Row(id: id, kind: role == .coach ? "note" : "pnote", data: [:]), role: role)
        n.clientId = clientId
        n.at = now
        return n
    }

    public var isShared: Bool { sentAt != nil }
    /// Текст отправлен, но потом его правили.
    public var hasUnsentEdits: Bool { isShared && (text != sharedText || (kind == .clientFree && title != sharedTitle)) }
    public var isEmpty: Bool {
        (title + text).trimmingCharacters(in: .whitespacesAndNewlines).isEmpty
    }

    public var data: JSONValue {
        let when = JSONValue.date(at, keeping: raw["at"])
        let sent = JSONValue.date(sentAt, keeping: raw["sentAt"])
        switch kind {
        case .coachSession:
            return raw.setting(["cid": .text(clientId), "sid": .text(sessionId), "text": .string(text), "at": when])
        case .aboutClient:
            return raw.setting(["cid": .text(clientId), "text": .string(text), "at": when])
        case .coachFree:
            return raw.setting(["cid": .text(clientId), "sid": .text(sessionId), "title": .string(title),
                                "text": .string(text), "at": when])
        case .coachShared, .clientShared:
            return raw.setting(["cid": .text(clientId), "sid": .text(sessionId), "draft": .string(text),
                                "text": .string(sharedText), "sentAt": sent, "rx": .strings(reactions), "at": when])
        case .clientSession:
            return raw.setting(["cid": .text(clientId), "sid": .text(sessionId), "text": .string(text)])
        case .clientFree:
            return raw.setting(["cid": .text(clientId), "sid": .text(sessionId), "title": .string(title),
                                "text": .string(text), "at": when, "sentAt": sent,
                                "shTitle": .string(isShared ? sharedTitle : ""), "shText": .string(isShared ? sharedText : "")])
        }
    }
    public var change: Change { .put(id: id, kind: kind.rowKind, data: data) }
}

// MARK: Дневник, отзыв, анкета, фото

public struct DiaryEntry: Identifiable, Hashable, Sendable {
    public var id: String { "dy-\(clientId)-\(day)" }
    public var clientId: String
    public var day: String
    public var mood: Int?
    public var text: String
    public var shared: Bool
    public var at: Date?
    public var raw: JSONValue

    init?(row r: Row) {
        guard let cid = r["cid"].string, let day = r["day"].string else { return nil }
        clientId = cid
        self.day = day
        mood = r["mood"].int.flatMap { $0 > 0 ? $0 : nil }
        text = r["text"].string ?? ""
        shared = r["shared"].truthy
        at = DateParse.parse(r["at"].string) ?? DateParse.parse(r.updated_at)
        raw = r.data ?? [:]
    }

    public init(clientId: String, day: String) {
        self.clientId = clientId
        self.day = day
        mood = nil
        text = ""
        shared = false
        at = nil
        raw = [:]
    }

    public var isEmpty: Bool { mood == nil && text.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty }

    public var data: JSONValue {
        raw.setting(["cid": .string(clientId), "day": .string(day), "mood": mood.map { .number(Double($0)) } ?? .null,
                     "text": .string(text), "shared": .bool(shared)])
    }
    public var change: Change { .put(id: id, kind: "diary", data: data) }
}

public struct Feedback: Identifiable, Hashable, Sendable {
    public let id: String
    public var clientId: String
    public var sessionId: String?
    public var stars: Int?
    public var text: String
    public var publishable: Bool
    public var at: Date?
    public var raw: JSONValue

    init?(row r: Row) {
        guard let cid = r["cid"].string else { return nil }
        id = r.id
        clientId = cid
        sessionId = r["sid"].nonEmpty
        stars = r["stars"].int
        text = r["text"].string ?? ""
        publishable = r["pub"].truthy
        at = DateParse.parse(r["at"].string) ?? DateParse.parse(r.updated_at)
        raw = r.data ?? [:]
    }

    /// Первый отзыв клиента: он у каждого один.
    public init(clientId: String) {
        id = "rv-\(clientId)"
        self.clientId = clientId
        sessionId = nil
        stars = nil
        text = ""
        publishable = false
        at = nil
        raw = [:]
    }

    public var data: JSONValue {
        raw.setting(["cid": .string(clientId), "sid": .null, "stars": stars.map { .number(Double($0)) } ?? .null,
                     "text": .string(text), "pub": .bool(publishable)])
    }
    public var change: Change { .put(id: id, kind: "fb", data: data) }
}

public struct Intake: Identifiable, Hashable, Sendable {
    public var id: String { "in-\(clientId)" }
    public var clientId: String
    public var answers: [String: String]
    public var sent: Bool
    public var raw: JSONValue

    init?(row r: Row) {
        guard let cid = r["cid"].string else { return nil }
        clientId = cid
        answers = (r["answers"].object ?? [:]).compactMapValues(\.string)
        sent = r["sent"].truthy
        raw = r.data ?? [:]
    }

    public init(clientId: String) {
        self.clientId = clientId
        answers = [:]
        sent = false
        raw = [:]
    }

    public var data: JSONValue {
        let merged = (raw["answers"] ?? [:]).setting(answers.mapValues { .string($0) })
        return raw.setting(["cid": .string(clientId), "answers": merged, "sent": .bool(sent)])
    }
    public var change: Change { .put(id: id, kind: "intake", data: data) }
}

/// Фото к заданию. В общем ответе сервера только уменьшенная копия, полное фото приходит отдельно.
public struct TaskPhoto: Identifiable, Hashable, Sendable {
    public let id: String
    public var clientId: String
    public var taskId: String
    public var by: Role
    public var at: Date?
    /// `data:image/jpeg;base64,…`, до 240 точек.
    public var thumbnail: String
    public var raw: JSONValue

    init?(row r: Row) {
        guard let cid = r["cid"].string, let tid = r["tid"].string else { return nil }
        id = r.id
        clientId = cid
        taskId = tid
        by = r["by"].string == "coach" ? .coach : .client
        at = DateParse.parse(r["at"].string)
        thumbnail = r["th"].string ?? ""
        raw = r.data ?? [:]
    }

    /// Новое фото. Изменить его потом нельзя, только удалить.
    public static func upload(_ full: PhotoData, thumbnail: PhotoData, to t: TaskItem, by role: Role,
                              id: String = "im" + NewId.make(), now: Date = Date()) -> Change {
        .put(id: id, kind: "img", data: [
            "cid": .string(t.clientId), "tid": .string(t.id), "by": .string(role.rawValue), "at": .string(DateParse.string(now)),
            "w": .number(Double(full.width)), "h": .number(Double(full.height)),
            "th": .string(thumbnail.url), "data": .string(full.url),
        ])
    }
}

// MARK: День-исключение в расписании

public struct TimeSpan: Hashable, Sendable {
    public var from: String
    public var to: String
    public var raw: JSONValue

    init?(json: JSONValue?) {
        guard let json, let from = json["from"]?.nonEmpty, let to = json["to"]?.nonEmpty else { return nil }
        self.from = from
        self.to = to
        raw = json
    }
    public init(from: String, to: String) {
        self.from = from
        self.to = to
        raw = ["from": .string(from), "to": .string(to)]
    }

    public init(start: Int, finish: Int) { self.init(from: TimeSpan.text(start), to: TimeSpan.text(finish)) }

    /// Занятое время: у строки есть свой id, по нему её удаляет веб-версия.
    public static func busy(start: Int, finish: Int, id: String = NewId.make()) -> TimeSpan {
        var s = TimeSpan(start: start, finish: finish)
        s.raw = s.raw.setting(["id": .string(id)])
        return s
    }

    public var text: String { "\(from)–\(to)" }
    public static func text(_ minutes: Int) -> String { String(format: "%02d:%02d", minutes / 60, minutes % 60) }
    public var start: Int { TimeSpan.minutes(from) }
    public var finish: Int { TimeSpan.minutes(to) }

    public static func minutes(_ hhmm: String) -> Int {
        let p = hhmm.split(separator: ":").map { Int($0) ?? 0 }
        return (p.first ?? 0) * 60 + (p.count > 1 ? p[1] : 0)
    }
}

public struct DaySchedule: Identifiable, Hashable, Sendable {
    public let id: String
    public var key: String
    public var from: String?
    public var to: String?
    public var busy: [TimeSpan]
    public var off: Bool
    public var own: Bool
    public var raw: JSONValue

    init?(row r: Row) {
        guard let key = r["key"].string else { return nil }
        id = r.id
        self.key = key
        from = r["from"].nonEmpty
        to = r["to"].nonEmpty
        busy = (r["busy"].array ?? []).compactMap { TimeSpan(json: $0) }
        off = r["off"].truthy
        own = r["own"] != .bool(false) && from != nil
        raw = r.data ?? [:]
    }

    /// Обычный день: пока ничем не отличается от шаблона недели.
    public init(key: String, id: String = NewId.make()) {
        self.id = id
        self.key = key
        from = nil
        to = nil
        busy = []
        off = false
        own = false
        raw = [:]
    }

    /// Выходной или свои часы вместо шаблона недели.
    public var isException: Bool { off || hasOwnHours }
    public var hasOwnHours: Bool { !off && own && from != nil && to != nil }

    public var data: JSONValue {
        raw.setting(["key": .string(key), "from": .text(hasOwnHours ? from : nil), "to": .text(hasOwnHours ? to : nil),
                     "busy": .array(busy.map(\.raw)), "off": .bool(off), "own": .bool(hasOwnHours)])
    }
    public var change: Change { .put(id: id, kind: "day", data: data) }
}
