import Foundation

/// Частота встреч: те же четыре варианта, что в веб-версии.
public enum Frequency {
    public static let choices = [7, 14, 28, 0]
    public static func title(_ every: Int?) -> String {
        switch every {
        case nil: return "Не задана"
        case 7: return "Раз в неделю"
        case 14: return "Раз в 2 недели"
        case 28: return "Раз в месяц"
        case 0: return "По договорённости"
        case let n?: return "Раз в \(n) \(Fmt.plural(n, "день", "дня", "дней"))"
        }
    }
    public static func short(_ every: Int) -> String {
        switch every {
        case 7: return "Неделя"
        case 14: return "2 недели"
        default: return "Месяц"
        }
    }
}

/// Правила из app.js. Чистые функции: на входе данные кабинета и «сейчас», сервера и экрана нет.
public struct Rules: Sendable {
    public let space: SpaceSnapshot
    public let now: Date
    /// Что человек убрал кнопкой «Позже» / «Не сейчас» (хранится только на телефоне).
    public let hidden: Set<String>
    public let calendar: Calendar

    public init(_ space: SpaceSnapshot, now: Date = Date(), hidden: Set<String> = [], calendar: Calendar = .current) {
        self.space = space
        self.now = now
        self.hidden = hidden
        self.calendar = calendar
    }

    static let hour: TimeInterval = 3600
    static let day: TimeInterval = 86400

    // MARK: сессии

    /// Запросы клиентов, на которые должен ответить коуч.
    public func requests(of clientId: String? = nil) -> [Session] {
        space.sessions.filter {
            $0.status == .pending && !$0.waitsClient && $0.date > now && (clientId == nil || $0.clientId == clientId)
        }
    }

    /// Клиент отменил подтверждённую сессию, которая ещё впереди.
    public func cancellations() -> [Session] {
        space.sessions.filter { $0.status == .cancelled && $0.was != SessionStatus.pending.rawValue && $0.date > now }
    }

    /// Подтверждённые сессии впереди.
    public func upcoming(of clientId: String? = nil) -> [Session] {
        space.sessions.filter { $0.status == .confirmed && $0.date > now && (clientId == nil || $0.clientId == clientId) }
    }

    /// Ближайшая активная сессия клиента, даже если она ещё не подтверждена.
    public func next(of clientId: String) -> Session? {
        space.sessions(of: clientId).first { $0.isActive && $0.date > now }
    }

    public func past(of clientId: String) -> [Session] { space.sessions(of: clientId).filter { $0.isPast(now) } }
    public func lastPast(of clientId: String) -> Session? { past(of: clientId).last }

    /// С момента напоминания (за 30 часов, а если это ночь, то с вечера накануне) клиента просят подтвердить визит.
    public func needsVisit(_ s: Session) -> Bool {
        s.status == .confirmed && s.visit == nil && s.date > now && VisitReminder.time(for: s.date, calendar: calendar) <= now
    }

    /// Отмена или перенос сейчас были бы поздними (меньше 24 часов).
    public func isLate(_ s: Session) -> Bool {
        s.status == .confirmed && s.date.timeIntervalSince(now) < Self.day
    }

    // MARK: оплата и пакеты

    public struct PackageUse: Sendable {
        /// Пакеты по дате начала.
        public let packages: [SessionPackage]
        /// id пакета → сколько сессий списано.
        public let used: [String: Int]
        /// id сессии → пакет и номер сессии в нём.
        public let bySession: [String: (package: SessionPackage, index: Int)]

        public func left(_ p: SessionPackage) -> Int { p.count - (used[p.id] ?? 0) }
        public var active: [SessionPackage] { packages.filter { left($0) > 0 } }
    }

    /// Сессии списываются с пакетов по порядку, начиная с даты пакета.
    public func packageUse(of client: Client) -> PackageUse {
        let packages = client.packages.sorted { $0.start < $1.start }
        var used = Dictionary(packages.map { ($0.id, 0) }, uniquingKeysWith: { a, _ in a })
        var by: [String: (package: SessionPackage, index: Int)] = [:]
        for s in past(of: client.id) where !s.outsidePackage {
            let key = DayKey.of(s.date, calendar)
            if let p = packages.first(where: { used[$0.id, default: 0] < $0.count && key >= $0.start }) {
                used[p.id, default: 0] += 1
                by[s.id] = (p, used[p.id] ?? 0)
            }
        }
        return PackageUse(packages: packages, used: used, bySession: by)
    }

    static let askDays = 14.0

    /// «Оплатил(а)?»: прошедшие за 14 дней сессии без пакета и без отметки.
    public func toAskPayment(_ client: Client) -> [Session] {
        let use = packageUse(of: client)
        return past(of: client.id).filter {
            use.bySession[$0.id] == nil && $0.payment == nil && now.timeIntervalSince($0.end) < Self.askDays * Self.day
        }
    }

    /// «Ждёт оплаты»: коуч отметил, что не оплачено.
    public func unpaid(_ client: Client) -> [Session] {
        let use = packageUse(of: client)
        return past(of: client.id).filter { use.bySession[$0.id] == nil && $0.payment == .unpaid }
    }

    public func unpaidPackages(_ client: Client) -> [SessionPackage] { client.packages.filter { !$0.paid } }

    /// Цена разовой сессии такой длительности, иначе первая разовая цена, иначе 0.
    public func price(of s: Session) -> Double {
        let single = space.profile.tariffs.filter { $0.count == 1 }
        return (single.first { $0.duration == s.duration } ?? single.first)?.price ?? 0
    }

    public func debt(_ client: Client) -> Double {
        unpaid(client).reduce(0) { $0 + price(of: $1) } + unpaidPackages(client).reduce(0) { $0 + $1.price }
    }

    // MARK: свободное время

    static let step = 30

    public struct WorkDay: Equatable, Sendable {
        public let start: Int
        public let end: Int
        public let busy: [TimeSpan]
    }

    /// Рабочие часы дня: исключение на дату важнее шаблона недели, выходной закрывает день.
    public func workDay(_ key: String) -> WorkDay? {
        let day = space.days.first { $0.key == key }
        if day?.off == true { return nil }
        let weekday = DayKey.date(key, calendar).map { (calendar.component(.weekday, from: $0) + 5) % 7 }
        let rule = space.profile.week.first { r in weekday.map(r.days.contains) ?? false }
        var busy = day?.busy ?? []
        if let day, day.hasOwnHours, let from = day.from, let to = day.to {
            return WorkDay(start: TimeSpan.minutes(from), end: TimeSpan.minutes(to), busy: busy)
        }
        guard let rule else { return nil }
        if let lunch = rule.lunch { busy.append(lunch) }
        return WorkDay(start: TimeSpan.minutes(rule.from), end: TimeSpan.minutes(rule.to), busy: busy)
    }

    private func occupied(on key: String, skip: String? = nil) -> [(start: Int, duration: Int)] {
        let own = space.sessions.filter { $0.isActive && $0.id != skip }.map { ($0.date, $0.duration) }
        let other = space.busy.filter(\.isActive).map { ($0.date, $0.duration) }
        return (own + other).filter { DayKey.of($0.0, calendar) == key }.map { (minutes(of: $0.0), $0.1) }
    }

    /// Сколько минут сессий уже стоит в этот день.
    public func load(on key: String, skip: String? = nil) -> Int {
        occupied(on: key, skip: skip).reduce(0) { $0 + $1.duration }
    }

    /// Ещё одна сессия такой длины не помещается в дневной лимит.
    public func isFull(_ key: String, duration: Int? = nil, skip: String? = nil) -> Bool {
        let limit = space.profile.maxMinutes
        return limit > 0 && load(on: key, skip: skip) + (duration ?? space.profile.duration) > limit
    }

    func minutes(of d: Date) -> Int {
        let c = calendar.dateComponents([.hour, .minute], from: d)
        return (c.hour ?? 0) * 60 + (c.minute ?? 0)
    }

    /// Свободные начала сессии в этот день, в минутах от полуночи.
    /// `skip`: сессия, которую переносят, своё время не занимает. Коуч может превысить лимит дня.
    public func freeStarts(on key: String, duration: Int? = nil, skip: String? = nil, ignoringLimit: Bool = false) -> [Int] {
        guard let work = workDay(key) else { return [] }
        let length = duration ?? space.profile.duration
        if !ignoringLimit && isFull(key, duration: length, skip: skip) { return [] }
        let taken = occupied(on: key, skip: skip)
        let buffer = space.profile.buffer
        let blocks = work.busy.map { ($0.start, $0.finish) }
            + taken.map { ($0.start - buffer, $0.start + $0.duration + buffer) }
        let today = DayKey.of(now, calendar)
        if key < today { return [] }
        let earliest = key == today ? minutes(of: now) : -1
        return stride(from: work.start, through: work.end - length, by: Self.step).filter { t in
            t > earliest && !blocks.contains { t < $0.1 && t + length > $0.0 }
        }
    }

    // MARK: «Пора записать снова»

    public struct Slot: Hashable, Sendable {
        public let key: String
        public let minute: Int

        public init(key: String, minute: Int) {
            self.key = key
            self.minute = minute
        }
        public func date(_ calendar: Calendar = .current) -> Date? {
            DayKey.date(key, calendar).flatMap { calendar.date(bySettingHour: minute / 60, minute: minute % 60, second: 0, of: $0) }
        }
        public var time: String { String(format: "%02d:%02d", minute / 60, minute % 60) }
    }

    public struct Rebook: Hashable, Sendable {
        public let last: Session
        /// nil: коуч ещё не выбрал, как часто встречаются.
        public let slot: Slot?
        public let every: Int?
        public var asksFrequency: Bool { slot == nil }
    }

    /// Прошла последняя сессия (от часа до 14 дней назад), а следующей нет.
    func rebookDue(_ c: Client) -> Session? {
        guard !c.isArchived, c.every != 0, let last = lastPast(of: c.id), next(of: c.id) == nil else { return nil }
        let passed = now.timeIntervalSince(last.end)
        return passed >= Self.hour && passed <= 14 * Self.day ? last : nil
    }

    /// Ближайший свободный день начиная с `date`, время как можно ближе к прежнему.
    func slot(from date: Date) -> Slot? {
        let wanted = minutes(of: date)
        for i in 0..<14 {
            guard let d = calendar.date(byAdding: .day, value: i, to: date) else { continue }
            let key = DayKey.of(d, calendar)
            if let best = freeStarts(on: key).min(by: { abs($0 - wanted) < abs($1 - wanted) }) {
                return Slot(key: key, minute: best)
            }
        }
        return nil
    }

    public func rebookKey(_ last: Session) -> String { (space.role == .coach ? "cnb-" : "nb-") + last.id }

    public func rebook(_ c: Client) -> Rebook? {
        guard let last = rebookDue(c), !hidden.contains(rebookKey(last)) else { return nil }
        let every: Int
        if let e = c.every {
            every = e
        } else if space.role == .coach {
            return Rebook(last: last, slot: nil, every: nil)
        } else {
            every = 7
        }
        guard every > 0 else { return nil }
        var d = last.date
        repeat {
            guard let n = calendar.date(byAdding: .day, value: every, to: d) else { return nil }
            d = n
        } while d < now.addingTimeInterval(2 * Self.hour)
        return slot(from: d).map { Rebook(last: last, slot: $0, every: c.every) }
    }

    /// Все, кого пора записать. Сверху те, кто ждёт дольше.
    public func rebookList() -> [(client: Client, rebook: Rebook)] {
        space.activeClients.compactMap { c in rebook(c).map { (c, $0) } }
            .sorted { $0.1.last.date < $1.1.last.date }
    }

    // MARK: «Нужно решить» у коуча

    public enum Decision: Hashable, Sendable, Identifiable {
        case request(Session)
        case cancelled(Session)
        case askPayment(Session)
        case unpaid(Session)
        case unpaidPackage(SessionPackage)
        case rebook(Rebook)

        public var id: String {
            switch self {
            case .request(let s): return "request-\(s.id)"
            case .cancelled(let s): return "cancelled-\(s.id)"
            case .askPayment(let s): return "ask-\(s.id)"
            case .unpaid(let s): return "unpaid-\(s.id)"
            case .unpaidPackage(let p): return "package-\(p.id)"
            case .rebook(let r): return "rebook-\(r.last.id)"
            }
        }
    }

    public struct ClientDecisions: Identifiable, Sendable {
        public var id: String { client.id }
        public let client: Client
        public var items: [Decision]
    }

    /// Решения коуча, собранные по клиентам: запросы, отмены, оплата, новая запись.
    public func decisions() -> [ClientDecisions] {
        var groups: [ClientDecisions] = []
        func add(_ clientId: String, _ item: Decision) {
            if let i = groups.firstIndex(where: { $0.id == clientId }) {
                groups[i].items.append(item)
            } else if let c = space.client(clientId) {
                groups.append(ClientDecisions(client: c, items: [item]))
            }
        }
        requests().forEach { add($0.clientId, .request($0)) }
        cancellations().forEach { add($0.clientId, .cancelled($0)) }
        for c in space.clients {
            toAskPayment(c).forEach { add(c.id, .askPayment($0)) }
            unpaid(c).forEach { add(c.id, .unpaid($0)) }
            unpaidPackages(c).forEach { add(c.id, .unpaidPackage($0)) }
        }
        rebookList().forEach { add($0.client.id, .rebook($0.rebook)) }
        return groups
    }

    // MARK: «Нужно от вас» у клиента

    public enum ClientAction: Hashable, Sendable, Identifiable {
        case intake
        case offer(Session)
        case visit(Session)
        case rebook(Rebook)
        case review(update: Bool)

        public var id: String {
            switch self {
            case .intake: return "intake"
            case .offer(let s): return "offer-\(s.id)"
            case .visit(let s): return "visit-\(s.id)"
            case .rebook(let r): return "rebook-\(r.last.id)"
            case .review: return "review"
            }
        }
    }

    /// Следующая встреча клиента. Предложения коуча сюда не входят: на них сначала нужно ответить.
    public func clientNext(_ c: Client) -> Session? {
        space.sessions(of: c.id).first { $0.isActive && !$0.waitsClient && $0.date > now && !hidden.contains($0.id) }
    }

    public func clientActions(_ c: Client) -> [ClientAction] {
        var out: [ClientAction] = []
        let sessions = space.sessions(of: c.id)
        if space.profile.intakeOn, !space.profile.questions.isEmpty, space.intake(of: c.id)?.sent != true,
           !sessions.contains(where: { $0.status == .confirmed && $0.date < now }) {
            out.append(.intake)
        }
        let nextId = clientNext(c)?.id
        sessions.filter { $0.waitsClient && $0.date > now }.forEach { out.append(.offer($0)) }
        // Для ближайшей встречи «Приду» стоит прямо в её карточке.
        sessions.filter { needsVisit($0) && $0.id != nextId }.forEach { out.append(.visit($0)) }
        if let r = rebook(c) { out.append(.rebook(r)) }
        if let asked = c.reviewRequestedAt, !hidden.contains(reviewKey(asked)) {
            let review = space.review(of: c.id)
            if review == nil || (review?.at ?? .distantPast) < asked { out.append(.review(update: review != nil)) }
        }
        return out
    }

    public func reviewKey(_ asked: Date) -> String { "rq-" + DateParse.string(asked) }

    // MARK: задания и цели

    /// Открытые задания и всё, что задано после последней сессии.
    public func currentTasks(of clientId: String) -> [TaskItem] {
        let last = lastPast(of: clientId)
        return space.tasks(of: clientId).filter { !$0.done || last == nil || $0.sessionId == last?.id }
    }

    /// Открытые задания: сначала с ближайшим сроком, без срока в конце.
    public func openTasks(of clientId: String) -> [TaskItem] {
        space.tasks(of: clientId).filter { !$0.done }.enumerated()
            .sorted { ($0.element.deadline ?? "9", $0.offset) < ($1.element.deadline ?? "9", $1.offset) }
            .map(\.element)
    }

    /// Последние выполненные.
    public func recentlyDone(of clientId: String, limit: Int = 3) -> [TaskItem] {
        let done = space.tasks(of: clientId).filter(\.done)
        return Array(done.sorted { ($0.doneAt ?? .distantPast, $0.order) > ($1.doneAt ?? .distantPast, $1.order) }.prefix(limit))
    }

    /// Группы заданий «после сессии …», новые сверху.
    public func bySession(_ tasks: [TaskItem]) -> [(title: String, tasks: [TaskItem])] {
        let groups = Dictionary(grouping: tasks) { space.session($0.sessionId)?.id ?? "" }
        func date(_ id: String) -> Date { space.session(id)?.date ?? .distantPast }
        return groups.keys.sorted { date($0) > date($1) }.map { (Fmt.capitalized(sessionLabel($0)), groups[$0] ?? []) }
    }

    public func sessionLabel(_ sessionId: String?) -> String {
        space.session(sessionId).map { "после сессии \(Fmt.shortDay($0.date))" } ?? "до первой сессии"
    }

    public struct Deadline: Equatable, Sendable {
        public let text: String
        public let overdue: Bool
    }

    public func deadline(_ key: String?, done: Bool) -> Deadline? {
        guard let key, let d = DayKey.date(key, calendar) else { return nil }
        let overdue = !done && key < DayKey.of(now, calendar)
        return Deadline(text: (overdue ? "просрочено, " : "до ") + Fmt.shortDay(d), overdue: overdue)
    }

    /// Цели без архива: в работе, отложенные, достигнутые.
    public func goals(of clientId: String) -> [Goal] {
        let rank: [GoalStatus: Int] = [.active: 0, .paused: 1, .done: 2]
        return space.goals(of: clientId).filter { !$0.isArchived }.enumerated()
            .sorted { (rank[$0.element.status] ?? 0, $0.offset) < (rank[$1.element.status] ?? 0, $1.offset) }
            .map(\.element)
    }

    // MARK: дневник, заметки, статистика

    /// Непустые записи дневника, новые сверху. Коуч видит только те, которыми клиент поделился.
    public func diary(of clientId: String) -> [DiaryEntry] {
        space.diary.filter { $0.clientId == clientId && !$0.isEmpty && (space.role == .client || $0.shared) }
            .sorted { $0.day > $1.day }
    }

    public func diaryDay(_ key: String) -> String {
        guard let d = DayKey.date(key, calendar) else { return key }
        if key == DayKey.of(now, calendar) { return "Сегодня" }
        if let y = calendar.date(byAdding: .day, value: -1, to: now), key == DayKey.of(y, calendar) { return "Вчера" }
        return Fmt.capitalized(Fmt.date(d))
    }

    public struct NoteEntry: Identifiable, Hashable, Sendable {
        public let id: String
        public let title: String
        public let text: String
        public let label: String
        public let at: Date?
        public let fromClient: Bool
        public let sent: Bool
    }

    /// Всё, что коуч видит в заметках по этому клиенту, новые сверху (`noteEntries`).
    public func noteEntries(of clientId: String) -> [NoteEntry] {
        let entries: [NoteEntry] = space.notes.compactMap { n in
            guard n.clientId == clientId else { return nil }
            let session = space.session(n.sessionId)
            let label = session.map { "Сессия \(Fmt.shortDay($0.date))" }
            func entry(_ tail: String, title: String = "", text: String? = nil, at: Date? = nil,
                       fromClient: Bool = false, sent: Bool = false) -> NoteEntry {
                NoteEntry(id: n.id, title: title, text: text ?? n.text, label: tail, at: at ?? n.at ?? session?.date,
                          fromClient: fromClient, sent: sent)
            }
            switch n.kind {
            case .aboutClient: return entry("О клиенте")
            case .coachSession: return label.map { entry("\($0) · для себя") }
            case .coachShared: return label.map { entry("\($0) · для клиента", sent: n.isShared) }
            case .clientShared:
                guard n.isShared, let label else { return nil }
                return entry("\(label) · от клиента", text: n.sharedText, at: n.sentAt, fromClient: true)
            case .clientFree, .clientSession:
                guard n.isShared, let label else { return nil }
                return entry("\(label) · от клиента", title: n.sharedTitle, text: n.sharedText, at: n.sentAt, fromClient: true)
            case .coachFree: return entry(label.map { "\($0) · заметка" } ?? "Свободная", title: n.title)
            }
        }
        return entries
            .filter { !($0.title + $0.text).trimmingCharacters(in: .whitespacesAndNewlines).isEmpty }
            .sorted { ($0.at ?? .distantPast) > ($1.at ?? .distantPast) }
    }

    public struct Stats: Equatable, Sendable {
        public var sessions = 0
        public var minutes = 0
        public var goals = 0
        public var goalsDone = 0
        public var tasks = 0
        public var tasksDone = 0
    }

    public func stats(of clientId: String) -> Stats {
        let held = past(of: clientId).filter { !$0.noShow }
        let goals = space.goals(of: clientId), tasks = space.tasks(of: clientId)
        return Stats(sessions: held.count, minutes: held.reduce(0) { $0 + $1.duration },
                     goals: goals.count, goalsDone: goals.filter { $0.status == .done }.count,
                     tasks: tasks.count, tasksDone: tasks.filter(\.done).count)
    }
}

/// День как строка `yyyy-MM-dd` в часовом поясе телефона (`keyOf` в app.js).
public enum DayKey {
    public static func of(_ d: Date, _ calendar: Calendar = .current) -> String {
        let c = calendar.dateComponents([.year, .month, .day], from: d)
        return String(format: "%04d-%02d-%02d", c.year ?? 0, c.month ?? 0, c.day ?? 0)
    }
    public static func date(_ key: String, _ calendar: Calendar = .current) -> Date? {
        let p = key.split(separator: "-").compactMap { Int($0) }
        guard p.count == 3 else { return nil }
        return calendar.date(from: DateComponents(year: p[0], month: p[1], day: p[2]))
    }
}
