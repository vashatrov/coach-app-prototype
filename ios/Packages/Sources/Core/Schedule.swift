import Foundation

/// Почему введённое нельзя сохранить: текст показываем прямо в форме.
public struct Invalid: LocalizedError, Equatable {
    public let text: String
    public init(_ text: String) { self.text = text }
    public var errorDescription: String? { text }
}

/// Дни недели, 0 это понедельник.
public enum Weekday {
    public static let names = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"]

    /// «Будни», «Пн–Ср, Пт», «Каждый день».
    public static func label(_ days: [Int]) -> String {
        let a = Set(days).filter(names.indices.contains).sorted()
        switch a {
        case []: return "Дни не выбраны"
        case [0, 1, 2, 3, 4, 5, 6]: return "Каждый день"
        case [0, 1, 2, 3, 4]: return "Будни"
        case [5, 6]: return "Выходные"
        default: break
        }
        var out: [String] = [], i = 0
        while i < a.count {
            var j = i
            while j + 1 < a.count, a[j + 1] == a[j] + 1 { j += 1 }
            out.append(j - i >= 2 ? "\(names[a[i]])–\(names[a[j]])" : a[i...j].map { names[$0] }.joined(separator: ", "))
            i = j + 1
        }
        return out.joined(separator: ", ")
    }
}

public extension DayKey {
    static func adding(_ days: Int, to key: String, _ calendar: Calendar = .current) -> String {
        date(key, calendar).flatMap { calendar.date(byAdding: .day, value: days, to: $0) }.map { of($0, calendar) } ?? key
    }
    /// 0 это понедельник.
    static func weekday(_ key: String, _ calendar: Calendar = .current) -> Int? {
        date(key, calendar).map { (calendar.component(.weekday, from: $0) + 5) % 7 }
    }
    static func monday(of key: String, _ calendar: Calendar = .current) -> String {
        adding(-(weekday(key, calendar) ?? 0), to: key, calendar)
    }
    /// Все дни от `from` до `to`, не больше трёх месяцев.
    static func range(_ from: String, _ to: String, _ calendar: Calendar = .current) -> [String] {
        var out: [String] = [], key = from
        while key <= to && out.count < 92 {
            out.append(key)
            key = adding(1, to: key, calendar)
        }
        return out
    }
    /// «12–20 декабря», «28 декабря – 8 января», один день «Пт, 12 декабря».
    static func period(_ from: String, _ to: String, _ calendar: Calendar = .current) -> String {
        guard let a = date(from, calendar), let b = date(to, calendar) else { return from }
        if from == to { return Fmt.capitalized(Fmt.date(a)) }
        let sameMonth = from.prefix(7) == to.prefix(7)
        return sameMonth ? "\(calendar.component(.day, from: a))–\(Fmt.dayMonth(b))" : "\(Fmt.dayMonth(a)) – \(Fmt.dayMonth(b))"
    }
}

// MARK: день в календаре коуча

public extension Rules {
    /// Строка дня: сессия, свободное окно, занятое время или перерыв.
    enum AgendaItem: Hashable, Sendable, Identifiable {
        case session(Session)
        /// Свободное окно: начать можно в любое из `starts`.
        case free(start: Int, finish: Int, starts: [Int])
        case busy(TimeSpan)
        case lunch(TimeSpan)

        public var id: String {
            switch self {
            case .session(let s): return "s-\(s.id)"
            case .free(let a, _, _): return "free-\(a)"
            case .busy(let b): return "busy-\(b.from)-\(b.raw["id"]?.string ?? "")"
            case .lunch(let b): return "lunch-\(b.from)"
            }
        }
    }

    struct Agenda: Equatable, Sendable {
        public let key: String
        public let isPast: Bool
        /// nil: выходной.
        public let hours: WorkDay?
        public let items: [AgendaItem]
        /// Минуты сессий и лимит; 0 значит без ограничения.
        public let load: Int
        public let limit: Int
        public let isFull: Bool
        /// Клиенты не могут записаться, потому что день уже занят целиком.
        public let isOff: Bool
        public let hasOwnHours: Bool
    }

    func day(_ key: String) -> DaySchedule? { space.days.first { $0.key == key } }

    func rule(for key: String) -> WeekRule? {
        guard let w = DayKey.weekday(key, calendar) else { return nil }
        return space.profile.week.first { $0.days.contains(w) }
    }

    func activeSessions(on key: String) -> [Session] {
        space.sessions.filter { $0.isActive && DayKey.of($0.date, calendar) == key }
    }

    func agenda(_ key: String) -> Agenda {
        let work = workDay(key), day = day(key)
        let starts = freeStarts(on: key, ignoringLimit: true), length = space.profile.duration
        var items: [(Int, AgendaItem)] = activeSessions(on: key).map { (minutes(of: $0.date), .session($0)) }
        // Соседние начала через полчаса складываем в одно окно.
        var i = 0
        while i < starts.count {
            var j = i
            while j + 1 < starts.count, starts[j + 1] == starts[j] + Self.step { j += 1 }
            items.append((starts[i], .free(start: starts[i], finish: starts[j] + length, starts: Array(starts[i...j]))))
            i = j + 1
        }
        items += (day?.busy ?? []).map { ($0.start, .busy($0)) }
        if work != nil, day?.hasOwnHours != true, let lunch = rule(for: key)?.lunch { items.append((lunch.start, .lunch(lunch))) }
        return Agenda(key: key, isPast: key < DayKey.of(now, calendar), hours: work,
                      items: items.sorted { $0.0 < $1.0 }.map(\.1),
                      load: load(on: key), limit: space.profile.maxMinutes, isFull: isFull(key),
                      isOff: work == nil, hasOwnHours: day?.hasOwnHours == true)
    }

    /// С какой сессией пересекается новое время.
    func overlap(_ start: Date, duration: Int, skip: String? = nil) -> Session? {
        let end = start.addingTimeInterval(TimeInterval(duration * 60))
        return space.sessions.first { $0.isActive && $0.id != skip && start < $0.end && end > $0.date }
    }

    // MARK: исключения

    /// Подряд идущие дни с одинаковым режимом: выходной или свои часы.
    struct Period: Identifiable, Hashable, Sendable {
        public var id: String { from }
        public let from: String
        public var to: String
        /// nil: выходной.
        public let hours: TimeSpan?
        public var title: String { DayKey.period(from, to) }
        public var value: String { hours?.text ?? "выходной" }
    }

    func periods() -> [Period] {
        let today = DayKey.of(now, calendar)
        var out: [Period] = []
        for d in space.days.filter({ $0.isException && $0.key >= today }).sorted(by: { $0.key < $1.key }) {
            let hours = d.hasOwnHours ? TimeSpan(from: d.from ?? "", to: d.to ?? "") : nil
            if let last = out.last, last.hours == hours, DayKey.adding(1, to: last.to, calendar) == d.key {
                out[out.count - 1].to = d.key
            } else {
                out.append(Period(from: d.key, to: d.key, hours: hours))
            }
        }
        return out
    }
}

// MARK: изменения режима работы

/// Режим работы: каждая функция возвращает, что записать, или говорит, что не так.
public enum ScheduleEdit {
    static func check(_ start: Int, _ finish: Int) throws {
        if finish <= start { throw Invalid("Конец должен быть позже начала") }
    }

    /// Дни, которые вошли в эту строку, убираются из остальных.
    public static func save(_ rule: WeekRule, in profile: CoachProfile) throws -> Change {
        if rule.days.isEmpty { throw Invalid("Отметьте хотя бы один день") }
        try check(rule.start, rule.finish)
        if let l = rule.lunch, l.finish <= l.start || l.start <= rule.start || l.finish >= rule.finish {
            throw Invalid("Перерыв должен быть внутри \(rule.from)–\(rule.to)")
        }
        var profile = profile, rule = rule
        rule.days = Set(rule.days).sorted()
        var week = profile.week.filter { $0.id != rule.id }
        for i in week.indices { week[i].days.removeAll(where: rule.days.contains) }
        profile.week = (week + [rule]).filter { !$0.days.isEmpty }.sorted { ($0.days.min() ?? 0) < ($1.days.min() ?? 0) }
        return profile.change
    }

    public static func remove(_ rule: WeekRule, from profile: CoachProfile) -> Change {
        var profile = profile
        profile.week.removeAll { $0.id == rule.id }
        return profile.change
    }

    /// День без исключений и занятого времени хранить незачем.
    private static func tidy(_ d: DaySchedule, _ rules: Rules) -> [Change] {
        if d.isException || !d.busy.isEmpty { return [d.change] }
        return rules.day(d.key) == nil ? [] : [.delete(id: d.id)]
    }

    private static func reset(_ d: DaySchedule) -> DaySchedule {
        var d = d
        d.off = false
        d.own = false
        d.from = nil
        d.to = nil
        return d
    }

    public static func dayOff(_ key: String, _ rules: Rules) -> [Change] {
        var d = reset(rules.day(key) ?? DaySchedule(key: key))
        d.off = true
        return [d.change]
    }

    /// Вернуть день к шаблону недели. Занятое время остаётся.
    public static func resetDay(_ key: String, _ rules: Rules) -> [Change] {
        rules.day(key).map { tidy(reset($0), rules) } ?? []
    }

    public static func setHours(_ key: String, _ start: Int, _ finish: Int, _ rules: Rules) throws -> [Change] {
        try check(start, finish)
        var d = reset(rules.day(key) ?? DaySchedule(key: key))
        // Часы как в шаблоне: исключение не нужно.
        if let r = rules.rule(for: key), r.start == start, r.finish == finish { return tidy(d, rules) }
        d.own = true
        d.from = TimeSpan.text(start)
        d.to = TimeSpan.text(finish)
        return [d.change]
    }

    public static func addBusy(_ key: String, _ start: Int, _ finish: Int, _ rules: Rules) throws -> [Change] {
        try check(start, finish)
        var d = rules.day(key) ?? DaySchedule(key: key)
        d.busy.append(.busy(start: start, finish: finish))
        return [d.change]
    }

    public static func removeBusy(_ span: TimeSpan, on key: String, _ rules: Rules) -> [Change] {
        guard var d = rules.day(key), let i = d.busy.firstIndex(of: span) else { return [] }
        d.busy.remove(at: i)
        return tidy(d, rules)
    }

    /// Выходной или свои часы на период. `old`: период, который меняют.
    public static func savePeriod(_ from: String, _ to: String, hours: TimeSpan?, replacing old: Rules.Period? = nil,
                                  _ rules: Rules) throws -> [Change] {
        if from < DayKey.of(rules.now, rules.calendar) { throw Invalid("Эта дата уже прошла") }
        if to < from { throw Invalid("«По» не может быть раньше «С»") }
        if DayKey.adding(91, to: from, rules.calendar) < to { throw Invalid("Период не длиннее 3 месяцев") }
        if let hours { try check(hours.start, hours.finish) }
        var out: [Change] = []
        if let old {
            for key in DayKey.range(old.from, old.to, rules.calendar) where key < from || key > to { out += resetDay(key, rules) }
        }
        for key in DayKey.range(from, to, rules.calendar) {
            if let hours { out += try setHours(key, hours.start, hours.finish, rules) } else { out += dayOff(key, rules) }
        }
        return out
    }

    public static func removePeriod(_ p: Rules.Period, _ rules: Rules) -> [Change] {
        DayKey.range(p.from, p.to, rules.calendar).flatMap { resetDay($0, rules) }
    }
}
