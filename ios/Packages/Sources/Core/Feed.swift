import Foundation

/// Лента «Что нового». Телефон помнит снимок того, что уже видел; всё, что поменяла
/// другая сторона, становится событием (`feedFacts` и `feedDiff` в app.js).
public struct FeedFact: Codable, Equatable, Sendable {
    var client: String
    var status: String?
    var date: Date?
    var duration: Int?
    var waits: String?
    /// Кто создал.
    var by: String?
    var changedBy: String?
    var visit: Bool?
    var late: Bool?
    var reason: String?
    var title: String?
    var done: Bool?
    var reactions: Int?
    var comment: String?
    var coachComment: String?
    var coachSteps: [String]?
    /// Отметка времени: когда отправили, оценили, написали итоги.
    var stamp: String?
    var markBy: String?
    var markValue: Int?
    var summaryAt: String?
    var archived: Bool?
    var archivedBy: String?
    /// Сессия, задание или день, к которому относится событие.
    var parent: String?

    init(client: String) { self.client = client }
}

public struct FeedEvent: Codable, Identifiable, Hashable, Sendable {
    public enum Kind: String, Codable, Sendable {
        case session, task, goal, clientNote, coachNote, intake, review, diary
    }
    public let id: String
    public let at: Date
    public let kind: Kind
    public let targetId: String
    public let clientId: String
    public let text: String
    public var readAt: Date?

    public var isRead: Bool { readAt != nil }
}

public struct Feed: Codable, Equatable, Sendable {
    public private(set) var snapshot: [String: FeedFact]?
    public private(set) var events: [FeedEvent] = []

    static let keepDays = 30.0
    static let limit = 80

    public init() {}

    public var unread: [FeedEvent] { events.filter { !$0.isRead } }

    /// Сравнить с тем, что было, и дописать события. Первый раз только запоминаем.
    public mutating func sync(_ space: SpaceSnapshot, now: Date = Date()) {
        let facts = Self.facts(space)
        if let old = snapshot {
            for e in Self.diff(old, facts, space: space, now: now)
            where !events.contains(where: { !$0.isRead && $0.targetId == e.targetId && $0.text == e.text }) {
                events.insert(e, at: 0)
            }
        }
        let cut = now.addingTimeInterval(-Self.keepDays * 86400)
        events = Array(events.filter { $0.at > cut }.prefix(Self.limit))
        snapshot = facts
    }

    /// Отметить прочитанным. true, если что-то изменилось.
    @discardableResult
    public mutating func markRead(now: Date = Date(), where match: (FeedEvent) -> Bool = { _ in true }) -> Bool {
        var changed = false
        for i in events.indices where !events[i].isRead && match(events[i]) {
            events[i].readAt = now
            changed = true
        }
        return changed
    }

    // MARK: факты

    static func facts(_ s: SpaceSnapshot) -> [String: FeedFact] {
        let coach = s.role == .coach
        var f: [String: FeedFact] = [:]
        for x in s.sessions {
            var a = FeedFact(client: x.clientId)
            a.status = x.status.rawValue
            a.date = x.date
            a.duration = x.duration
            a.waits = x.waitingFor.rawValue
            a.by = x.createdBy.rawValue
            a.visit = x.visit != nil
            a.changedBy = x.declinedBy
            a.late = x.late
            a.reason = x.reason
            f["s:\(x.id)"] = a
        }
        for n in s.notes where n.isShared {
            guard let x = s.session(n.sessionId) else { continue }
            var a = FeedFact(client: x.clientId)
            a.stamp = n.raw["sentAt"]?.string
            a.date = x.date
            a.parent = x.id
            switch n.kind {
            case .clientShared where coach: f["cs:\(x.id)"] = a
            case .clientFree where coach: f["pn:\(n.id)"] = a
            case .coachShared where !coach: f["sn:\(x.id)"] = a
            default: break
            }
        }
        for t in s.tasks {
            var a = FeedFact(client: t.clientId)
            a.title = t.title
            a.by = t.createdBy.rawValue
            a.done = t.done
            a.changedBy = t.doneBy
            a.reactions = t.reactions.count
            a.comment = t.comment
            a.coachComment = t.coachComment
            a.coachSteps = t.steps.filter { $0.by == "coach" }.map(\.id)
            f["t:\(t.id)"] = a
        }
        for g in s.goals {
            var a = FeedFact(client: g.clientId)
            a.title = g.title
            a.status = g.status.rawValue
            a.changedBy = g.statusBy
            a.stamp = g.lastMark?.raw["at"]?.string
            a.markBy = g.lastMark?.by
            a.markValue = g.lastMark?.value
            a.summaryAt = g.raw["reflAt"]?.nonEmpty
            a.archived = g.isArchived
            a.archivedBy = g.archivedBy
            f["g:\(g.id)"] = a
        }
        for p in s.photos {
            guard let t = s.tasks.first(where: { $0.id == p.taskId }) else { continue }
            var a = FeedFact(client: p.clientId)
            a.parent = t.id
            a.by = p.by.rawValue
            a.title = t.title
            f["im:\(p.id)"] = a
        }
        if coach {
            for i in s.intakes where i.sent { f["in:\(i.clientId)"] = FeedFact(client: i.clientId) }
            for c in s.clients {
                guard let r = s.review(of: c.id) else { continue }
                var a = FeedFact(client: c.id)
                a.stamp = r.at.map(DateParse.string)
                a.markValue = r.stars
                f["rv:\(c.id)"] = a
            }
            for d in s.diary where d.shared && !d.isEmpty {
                var a = FeedFact(client: d.clientId)
                a.stamp = d.at.map(DateParse.string)
                a.parent = d.day
                f["dy:\(d.clientId)-\(d.day)"] = a
            }
        } else {
            for c in s.clients {
                guard let asked = c.reviewRequestedAt else { continue }
                var a = FeedFact(client: c.id)
                a.stamp = DateParse.string(asked)
                f["rq:\(c.id)"] = a
            }
        }
        return f
    }

    // MARK: сравнение

    static func diff(_ old: [String: FeedFact], _ new: [String: FeedFact], space: SpaceSnapshot, now: Date) -> [FeedEvent] {
        let coach = space.role == .coach
        let me = space.role.rawValue
        var out: [FeedEvent] = []
        func add(_ kind: FeedEvent.Kind, _ target: String, _ client: String, _ text: String) {
            out.append(FeedEvent(id: NewId.make(), at: now, kind: kind, targetId: target, clientId: client, text: text))
        }
        for key in new.keys.sorted() {
            guard let b = new[key], let colon = key.firstIndex(of: ":") else { continue }
            let a = old[key]
            let id = String(key[key.index(after: colon)...])
            switch key[..<colon] {
            case "s":
                if let text = coach ? sessionForCoach(a, b) : sessionForClient(a, b, now: now) { add(.session, id, b.client, text) }
            case "t":
                if let text = coach ? taskForCoach(a, b) : taskForClient(a, b) { add(.task, id, b.client, text) }
            case "g":
                if let text = goal(a, b, coach: coach, me: me) { add(.goal, id, b.client, text) }
            case "cs", "pn":
                if a == nil || a?.stamp != b.stamp { add(.clientNote, b.parent ?? id, b.client, noteText(b)) }
            case "sn":
                if a == nil || a?.stamp != b.stamp { add(.coachNote, id, b.client, noteText(b)) }
            case "in":
                if a == nil { add(.intake, b.client, b.client, "Заполнена анкета знакомства") }
            case "rv":
                if a == nil || a?.stamp != b.stamp {
                    add(.review, "rv-\(id)", b.client, (a == nil ? "Новый отзыв" : "Изменён отзыв") + (b.markValue.map { ": \($0) из 5" } ?? ""))
                }
            case "rq":
                if a == nil || a?.stamp != b.stamp { add(.review, "rq-\(id)", b.client, "Коуч просит оставить отзыв") }
            case "dy":
                if a == nil || a?.stamp != b.stamp {
                    add(.diary, "dy-\(id)", b.client, "Запись в дневнике: " + Rules(space, now: now).diaryDay(b.parent ?? "").lowercased())
                }
            case "im":
                if a == nil, b.by != me { add(.task, b.parent ?? "", b.client, "Фото к заданию «\(b.title ?? "")»") }
            default:
                break
            }
        }
        for key in old.keys.sorted() where new[key] == nil {
            guard let a = old[key] else { continue }
            if coach, key.hasPrefix("rv:") {
                add(.review, "rv-\(key.dropFirst(3))", a.client, "Клиент удалил отзыв")
            }
            if !coach, key.hasPrefix("s:"), a.status == "confirmed" || a.status == "pending", (a.date ?? .distantPast) > now {
                add(.session, String(key.dropFirst(2)), a.client, "Запись отменена: " + when(a))
            }
        }
        return out
    }

    private static func when(_ f: FeedFact) -> String {
        Fmt.dated(Session(id: "", clientId: "", date: f.date ?? .distantPast, duration: f.duration ?? 60))
    }
    private static func noteText(_ f: FeedFact) -> String {
        "Заметка к сессии " + (f.date.map(Fmt.shortDay) ?? "")
    }

    private static func sessionForCoach(_ a: FeedFact?, _ b: FeedFact) -> String? {
        let time = when(b)
        let reason = (b.reason ?? "").isEmpty ? "" : " · причина: \(b.reason ?? "")"
        guard let a else {
            return b.status == "pending" && b.waits == "coach" && b.by == "client" ? "Просит запись: \(time)" : nil
        }
        if a.date != b.date && b.status == "pending" && b.waits == "coach" {
            return "Просит перенести на \(time)" + (b.late == true ? " · меньше чем за 24 ч" : "") + reason
        }
        if a.status != b.status {
            if a.status == "pending" && a.waits == "client" && b.status == "confirmed" { return "Принято ваше предложение: \(time)" }
            if b.status == "declined" && b.changedBy == "client" { return "Отклонено ваше предложение: \(time)" }
            if b.status == "cancelled" {
                return (a.status == "pending" ? "Отменён запрос: " : "Отменена запись: ") + time
                    + (b.late == true && a.status == "confirmed" ? " · поздняя отмена" : "") + reason
            }
        }
        return a.visit != true && b.visit == true ? "Подтверждён визит: \(time)" : nil
    }

    private static func sessionForClient(_ a: FeedFact?, _ b: FeedFact, now: Date) -> String? {
        let time = when(b)
        let date = b.date ?? .distantPast
        guard let a else {
            guard date > now else { return nil }
            if b.status == "pending" && b.waits == "client" { return "Предлагает запись: \(time)" }
            return b.status == "confirmed" ? "Новая запись: \(time)" : nil
        }
        if a.date != b.date && b.status == "pending" && b.waits == "client" { return "Предлагает перенести на \(time)" }
        if (a.date != b.date || a.duration != b.duration) && a.status == "confirmed" && b.status == "confirmed" && date <= now {
            return "Коуч исправил время сессии: \(time)"
        }
        if a.date != b.date && a.status == "confirmed" && b.status == "confirmed" { return "Коуч перенёс сессию: \(time)" }
        if a.status != b.status {
            if b.status == "confirmed" && a.waits != "client" { return "Запись подтверждена: \(time)" }
            if b.status == "declined" && b.changedBy != "client" {
                return (a.status == "confirmed" ? "Коуч отменил сессию: " : "Время не подошло: ") + time
            }
            if b.status == "cancelled" { return "Запись отменена: \(time)" }
        }
        return nil
    }

    private static func taskForCoach(_ a: FeedFact?, _ b: FeedFact) -> String? {
        let q = "«\(b.title ?? "")»"
        guard let a else { return b.by == "client" ? "Новое задание: \(q)" : nil }
        if a.done != true && b.done == true && b.changedBy == "client" { return "Выполнено задание \(q)" }
        if let c = b.comment, !c.isEmpty, a.comment != c { return "Комментарий к заданию \(q)" }
        return nil
    }

    private static func taskForClient(_ a: FeedFact?, _ b: FeedFact) -> String? {
        let q = "«\(b.title ?? "")»"
        guard let a else { return b.by != "client" ? "Новое задание: \(q)" : nil }
        if a.done != true && b.done == true && b.changedBy == "coach" { return "Отмечено выполненным: \(q)" }
        if (b.reactions ?? 0) > (a.reactions ?? 0) { return "🎉 за задание \(q)" }
        let added = Set(b.coachSteps ?? []).subtracting(a.coachSteps ?? []).count
        if added > 0 { return (added > 1 ? "Новые шаги (\(added)) в задании " : "Новый шаг в задании ") + q }
        if let c = b.coachComment, !c.isEmpty, a.coachComment != c { return "Комментарий к заданию \(q)" }
        return nil
    }

    private static func goal(_ a: FeedFact?, _ b: FeedFact, coach: Bool, me: String) -> String? {
        let q = "«\(b.title ?? "")»"
        let status = (b.status == "done" ? "Цель достигнута: " : b.status == "paused" ? "Цель отложена: " : "Цель снова в работе: ") + q
        if let a, (a.archived ?? false) != (b.archived ?? false), let by = b.archivedBy, by != me {
            return (b.archived == true ? "Цель убрана в архив: " : "Цель возвращена из архива: ") + q
        }
        if coach {
            guard let a else { return nil }
            if b.summaryAt != nil && a.summaryAt != b.summaryAt && a.status == b.status { return "Итоги по цели \(q)" }
            if a.status != b.status && b.changedBy == "client" { return status }
            if b.stamp != nil && a.stamp != b.stamp && b.markBy == "client" {
                return "Самооценка по цели \(q): \(b.markValue ?? 0) из 10"
            }
            return nil
        }
        guard let a else { return "Новая цель: \(q)" }
        if a.status != b.status && b.changedBy != "client" { return status }
        if b.stamp != nil && a.stamp != b.stamp && b.markBy == "coach" { return "Оценка по цели \(q): \(b.markValue ?? 0) из 10" }
        return nil
    }
}
