import Foundation

/// Заметки, дневник, отзывы и анкета: что, кому и когда показывать (`noteEntries`, `rqDue`, `dyList` в app.js).
public extension Rules {
    static let noteTitleLimit = 200
    /// Сервер принимает запись до 20 КБ. Русская буква занимает 2 байта, а у отправленной заметки
    /// хранятся и черновик, и то, что видит другая сторона.
    static let noteLimit = 9000
    static let sharedNoteLimit = 4500
    static let diaryLimit = 5000
    static let reviewLimit = 1000

    // MARK: заметки

    struct NoteEntry: Identifiable, Hashable, Sendable {
        /// Что открывается по нажатию.
        public enum Place: Hashable, Sendable { case session(String), about(String), note(String) }
        public let id: String
        public let clientId: String?
        public let title: String
        public let text: String
        public let label: String
        public let at: Date?
        /// Написала другая сторона.
        public let fromOther: Bool
        public let sent: Bool
        /// Не относится к сессии.
        public let isFree: Bool
        public let place: Place

        public var headline: String {
            let t = title.trimmingCharacters(in: .whitespacesAndNewlines)
            return t.isEmpty ? Fmt.firstLine(text) : t
        }
        /// Вторая строка: начало текста, если сверху заголовок.
        public var preview: String {
            title.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty ? "" : Fmt.firstLine(text)
        }
    }

    enum NoteFilter: String, CaseIterable, Identifiable, Sendable {
        case all, sessions, free, other
        public var id: String { rawValue }
        public func title(for role: Role) -> String {
            switch self {
            case .all: return "Все"
            case .sessions: return "К сессиям"
            case .free: return "Свободные"
            case .other: return role == .coach ? "От клиентов" : "От коуча"
            }
        }
    }

    /// Всё, что эта сторона видит в заметках, новые сверху. Без `clientId` по всем клиентам.
    func noteEntries(of clientId: String? = nil) -> [NoteEntry] {
        space.notes.compactMap(entry)
            .filter { clientId == nil || $0.clientId == clientId }
            .filter { !($0.title + $0.text).trimmingCharacters(in: .whitespacesAndNewlines).isEmpty }
            .sorted { ($0.at ?? .distantPast, $0.id) > ($1.at ?? .distantPast, $1.id) }
    }

    private func entry(_ n: Note) -> NoteEntry? {
        let session = space.session(n.sessionId)
        let label = session.map { "Сессия \(Fmt.shortDay($0.date))" }
        func make(_ text: String, _ label: String, title: String = "", at: Date? = nil, other: Bool = false, sent: Bool = false,
                  place: NoteEntry.Place? = nil) -> NoteEntry {
            NoteEntry(id: n.id, clientId: n.clientId.flatMap { space.client($0)?.id }, title: title, text: text, label: label,
                      at: at ?? n.at ?? session?.date, fromOther: other, sent: sent, isFree: session == nil,
                      place: place ?? session.map { .session($0.id) } ?? .note(n.id))
        }
        switch n.kind {
        case .aboutClient:
            return n.clientId.map { make(n.text, "О клиенте", place: .about($0)) }
        case .coachSession, .clientSession:
            return label.map { make(n.text, "\($0) · для себя") }
        case .coachShared, .clientShared:
            guard let label else { return nil }
            let byCoach = n.kind == .coachShared
            if byCoach == (space.role == .coach) {
                return make(n.text, "\(label) · для \(byCoach ? "клиента" : "коуча")", sent: n.isShared)
            }
            return n.isShared ? make(n.sharedText, "\(label) · от \(byCoach ? "коуча" : "клиента")", at: n.sentAt, other: true) : nil
        case .clientFree where space.role == .coach:
            guard n.isShared, let label else { return nil }
            return make(n.sharedText, "\(label) · от клиента", title: n.sharedTitle, at: n.sentAt, other: true)
        case .coachFree, .clientFree:
            return make(n.text, label.map { "\($0) · заметка" } ?? "Свободная", title: n.title,
                        sent: n.isShared && label != nil, place: .note(n.id))
        }
    }

    func noteEntries(_ filter: NoteFilter, query: String = "") -> [NoteEntry] {
        let q = query.trimmingCharacters(in: .whitespacesAndNewlines)
        return noteEntries().filter { e in
            switch filter {
            case .all: break
            case .sessions: if e.isFree { return false }
            case .free: if !e.isFree { return false }
            case .other: if !e.fromOther { return false }
            }
            guard !q.isEmpty else { return true }
            let name = space.role == .coach ? e.clientId.flatMap { space.client($0)?.name } ?? "" : ""
            return [e.title, e.text, e.label, name].contains { $0.localizedCaseInsensitiveContains(q) }
        }
    }

    struct NoteGroup: Identifiable, Sendable {
        public let id: String
        public let title: String
        public let entries: [NoteEntry]
    }

    /// По клиентам: первым тот, у кого самая новая заметка. Без клиента в группе «Общие».
    func grouped(_ entries: [NoteEntry]) -> [NoteGroup] {
        var order: [String] = []
        for e in entries where !order.contains(e.clientId ?? "") { order.append(e.clientId ?? "") }
        return order.map { id in
            NoteGroup(id: id, title: space.client(id)?.name ?? "Общие", entries: entries.filter { ($0.clientId ?? "") == id })
        }
    }

    /// Свои заметки из раздела «Заметки», привязанные к сессии.
    func linkedNotes(to sessionId: String) -> [NoteEntry] {
        noteEntries().filter { e in
            guard case .note(let id) = e.place else { return false }
            return space.notes.first { $0.id == id }?.sessionId == sessionId
        }
    }

    /// Заметки клиента из его раздела «Заметки», которыми он поделился с коучем.
    func sharedNotes(to sessionId: String) -> [Note] {
        space.notes.filter { $0.kind == .clientFree && $0.sessionId == sessionId && $0.isShared }
            .sorted { ($0.sentAt ?? .distantPast) < ($1.sentAt ?? .distantPast) }
    }

    /// К каким сессиям можно привязать заметку, новые сверху.
    func noteSessions(of clientId: String) -> [Session] {
        Array(space.sessions(of: clientId).filter(\.isActive).reversed())
    }

    // MARK: отзывы

    /// Коуч попросил отзыв (или новый отзыв), и клиент ещё не ответил.
    func reviewPending(_ c: Client) -> Bool {
        guard let asked = c.reviewRequestedAt else { return false }
        return (space.review(of: c.id)?.at ?? .distantPast) < asked
    }

    /// Просьба видна клиенту на главной, пока он не ответил и не нажал «Не сейчас».
    func reviewDue(_ c: Client) -> Bool {
        reviewPending(c) && !(c.reviewRequestedAt.map { hidden.contains(reviewKey($0)) } ?? true)
    }

    struct ClientReview: Identifiable, Sendable {
        public var id: String { client.id }
        public let client: Client
        public let review: Feedback
    }

    /// Отзывы всех клиентов, новые сверху.
    func reviews() -> [ClientReview] {
        space.clients.compactMap { c in space.review(of: c.id).map { ClientReview(client: c, review: $0) } }
            .sorted { ($0.review.at ?? .distantPast) > ($1.review.at ?? .distantPast) }
    }

    /// Кого попросили, а отзыва ещё нет.
    func reviewsAwaited() -> [Client] {
        space.clients.filter { $0.reviewRequestedAt != nil && space.review(of: $0.id) == nil }
            .sorted { ($0.reviewRequestedAt ?? .distantPast) > ($1.reviewRequestedAt ?? .distantPast) }
    }

    func averageStars() -> Double? {
        let stars = reviews().compactMap(\.review.stars).filter { $0 > 0 }
        return stars.isEmpty ? nil : Double(stars.reduce(0, +)) / Double(stars.count)
    }

    static func average(_ v: Double) -> String { String(format: "%.1f", v).replacingOccurrences(of: ".", with: ",") }

    /// Текст отзыва для поста в соцсетях.
    static func post(_ r: Feedback, by c: Client) -> String {
        "«\(r.text)»\n— \(c.name)" + (r.stars.map { ", \($0) из 5" } ?? "")
    }

    // MARK: дневник

    static let moods = ["😞", "😕", "😐", "🙂", "😄"]
    static let moodNames = ["Очень плохо", "Так себе", "Нормально", "Хорошо", "Отлично"]

    var today: String { DayKey.of(now, calendar) }

    struct MoodDay: Identifiable, Equatable, Sendable {
        public let id: String
        public let number: Int
        public let mood: Int?
    }

    /// Настроение за 14 дней, сегодня последнее. Коуч видит только те дни, которыми клиент поделился.
    func moodDays(of clientId: String) -> [MoodDay] {
        let entries = Dictionary(diary(of: clientId).map { ($0.day, $0.mood) }, uniquingKeysWith: { a, _ in a })
        return (0..<14).reversed().compactMap { back in
            calendar.date(byAdding: .day, value: -back, to: now).map { d in
                let key = DayKey.of(d, calendar)
                return MoodDay(id: key, number: calendar.component(.day, from: d), mood: entries[key] ?? nil)
            }
        }
    }

    // MARK: анкета

    /// Анкета нужна до первой встречи, если коуч её включил.
    func intakeDue(_ c: Client) -> Bool {
        space.profile.intakeOn && !space.profile.questions.isEmpty && space.intake(of: c.id)?.sent != true
            && !space.sessions(of: c.id).contains { $0.status == .confirmed && $0.date < now }
    }

    /// Сколько букв можно написать в одном ответе, чтобы вся анкета поместилась в одну запись.
    var answerLimit: Int { min(3000, Self.noteLimit / max(1, space.profile.questions.count)) }
}

public extension Note {
    /// Отправить коучу то, что сейчас в заметке.
    mutating func share(now: Date = Date()) {
        sharedTitle = title
        sharedText = text
        sentAt = now
    }

    mutating func revoke() {
        sentAt = nil
        sharedTitle = ""
        sharedText = ""
        reactions = []
        if raw["rx"] != nil { raw = raw.setting(["rx": []]) }
    }

    /// Привязать к сессии. Отвязанную заметку другая сторона больше не видит.
    mutating func bind(to session: String?) {
        sessionId = session
        if session == nil { revoke() }
    }

    static let reactionChoices = ["👍", "❤️", "🙏", "💡", "🤔", "🔥"]

    /// Меняет только реакции: остальное в чужой заметке трогать нельзя.
    func reacting(_ emoji: String) -> Change {
        .put(id: id, kind: kind.rowKind, data: raw.setting(["rx": .strings(reactions.toggling(emoji))]))
    }
}

extension Array where Element == String {
    func toggling(_ e: String) -> [String] { contains(e) ? filter { $0 != e } : self + [e] }
}
