import Foundation

/// Профиль нового кабинета: те же значения по умолчанию, что в веб-версии (`createSpace`).
public enum NewCabinet {
    public static let intakeQuestions = [
        "С каким запросом вы приходите? Что хотите изменить в своей жизни или работе?",
        "Как вы поймёте, что коучинг сработал? Какой результат хотите увидеть через 3 месяца?",
        "Что вы уже пробовали, чтобы с этим справиться?",
        "Что важно знать коучу о вас и удобном формате работы?",
    ]

    public static var defaultQuestions: [IntakeQuestion] {
        intakeQuestions.enumerated().map { IntakeQuestion(id: "q\($0 + 1)", text: $1) }
    }

    public static func profile(coachName: String, weekId: String = "i" + Codes.randomHex(bytes: 6)) -> JSONValue {
        let questions: [JSONValue] = defaultQuestions.map { ["id": .string($0.id), "text": .string($0.text)] }
        return [
            "coachName": .string(coachName),
            "settings": [
                "duration": 60,
                "buffer": 0,
                "week": [["id": .string(weekId), "days": [0, 1, 2, 3, 4], "from": "10:00", "to": "20:00"]],
            ],
            "intake": ["on": true, "questions": .array(questions)],
            "prof": [:],
        ]
    }
}

// MARK: Профиль коуча

public struct WeekRule: Identifiable, Hashable, Sendable {
    public let id: String
    /// Дни недели: 0 это понедельник.
    public var days: [Int]
    public var from: String
    public var to: String
    public var lunch: TimeSpan?
    public var raw: JSONValue

    public init(id: String = NewId.make(), days: [Int], from: String, to: String, lunch: TimeSpan? = nil) {
        self.id = id
        self.days = days
        self.from = from
        self.to = to
        self.lunch = lunch
        raw = ["id": .string(id)]
    }

    init?(json: JSONValue) {
        guard let from = json["from"]?.nonEmpty, let to = json["to"]?.nonEmpty else { return nil }
        days = (json["days"]?.array ?? []).compactMap(\.int)
        self.from = from
        self.to = to
        lunch = TimeSpan(json: json["brk"])
        id = json["id"]?.string ?? "\(days)-\(from)-\(to)"
        raw = json
    }

    public var start: Int { TimeSpan.minutes(from) }
    public var finish: Int { TimeSpan.minutes(to) }
    public var title: String { Weekday.label(days) }
    public var subtitle: String { "\(from)–\(to)" + (lunch.map { " · перерыв \($0.text)" } ?? "") }

    var json: JSONValue {
        raw.setting(["days": .array(days.map { .number(Double($0)) }), "from": .string(from), "to": .string(to),
                     "brk": lunch.map(\.raw) ?? (raw["brk"] == nil ? nil : .null)])
    }
}

/// Вариант стоимости: разовая сессия (count = 1) или пакет.
public struct Tariff: Identifiable, Hashable, Sendable {
    public let id: String
    public var name: String
    public var count: Int
    public var duration: Int
    public var price: Double
    public var raw: JSONValue

    public static let nameLimit = 60
    public static let counts = 1...20

    public init(id: String = NewId.make(), name: String = "", count: Int = 1, duration: Int = 60, price: Double = 0) {
        self.id = id
        self.name = name
        self.count = count
        self.duration = duration
        self.price = price
        raw = ["id": .string(id)]
    }

    init?(json: JSONValue) {
        guard let price = json["price"]?.double, price > 0, let n = json["n"]?.int, n > 0 else { return nil }
        self.price = price
        count = n
        duration = json["dur"]?.int ?? 60
        name = json["name"]?.string ?? ""
        id = json["id"]?.string ?? "\(n)-\(duration)-\(price)"
        raw = json
    }

    var json: JSONValue {
        raw.setting(["id": .string(id), "n": .number(Double(count)), "dur": .number(Double(duration)), "price": .number(price), "name": .string(name)])
    }

    public var title: String {
        if !name.isEmpty { return name }
        return count > 1 ? "Пакет из \(count) \(Fmt.plural(count, "сессии", "сессий", "сессий"))" : "Одна сессия"
    }
    public var subtitle: String {
        count > 1 ? "\(count) × \(Fmt.duration(duration)) · \(Fmt.rub(price / Double(count))) за сессию" : Fmt.duration(duration)
    }
}

public struct IntakeQuestion: Identifiable, Hashable, Sendable {
    public let id: String
    public var text: String
    public init(id: String, text: String) {
        self.id = id
        self.text = text
    }
}

/// Строка `profile`: имя коуча, расписание, анкета и страница для клиентов.
public struct CoachProfile: Hashable, Sendable {
    public var coachName = ""
    public var duration = 60
    public var buffer = 0
    /// Сколько минут сессий в день можно поставить; 0 значит без ограничения.
    public var maxMinutes = 0
    public var week: [WeekRule] = []
    public var intakeOn = false
    public var questions: [IntakeQuestion] = []
    public var contact = ""
    public var timeZone = ""
    public var about = ""
    public var approach = ""
    public var format = ""
    public var priceText = ""
    public var rules = ""
    public var tariffs: [Tariff] = []
    /// Фото профиля: `data:image/…` или пусто.
    public var photo = ""
    public var raw: JSONValue = [:]

    public init() {}

    private struct Schedule: Hashable {
        var duration: Int
        var buffer: Int
        var maxMinutes: Int
        var week: [WeekRule]

        init(_ settings: JSONValue?) {
            func positive(_ v: JSONValue?, _ fallback: Int) -> Int { v?.int.flatMap { $0 > 0 ? $0 : nil } ?? fallback }
            duration = positive(settings?["duration"], 60)
            buffer = positive(settings?["buffer"], 0)
            maxMinutes = positive(settings?["maxM"], 0)
            week = (settings?["week"]?.array ?? []).compactMap(WeekRule.init(json:))
        }
    }

    /// Настройки календаря: пишем только то, что поменяли.
    private var settings: JSONValue? {
        let old = Schedule(raw["settings"])
        var out = raw["settings"]
        func set(_ key: String, _ value: JSONValue) { out = (out ?? [:]).setting([key: value]) }
        if duration != old.duration { set("duration", .number(Double(duration))) }
        if buffer != old.buffer { set("buffer", .number(Double(buffer))) }
        if maxMinutes != old.maxMinutes { set("maxM", .number(Double(maxMinutes))) }
        if week != old.week { set("week", .array(week.map(\.json))) }
        return out
    }

    init(row r: Row) {
        raw = r.data ?? [:]
        coachName = r["coachName"].string ?? ""
        let prof = r["prof"], intake = r["intake"]
        let schedule = Schedule(raw["settings"])
        duration = schedule.duration
        buffer = schedule.buffer
        maxMinutes = schedule.maxMinutes
        week = schedule.week
        intakeOn = intake["on"]?.truthy ?? false
        questions = (intake["questions"]?.array ?? []).compactMap { q in
            q["id"]?.string.map { IntakeQuestion(id: $0, text: q["text"]?.string ?? "") }
        }
        for (key, field) in Self.pageFields { self[keyPath: field] = prof[key]?.string ?? "" }
        priceText = prof["price"]?.string ?? ""
        tariffs = Self.tariffs(prof)
    }

    /// Тексты страницы для клиентов и их ключи в `prof`.
    private static var pageFields: [(String, WritableKeyPath<CoachProfile, String>)] {
        [("contact", \.contact), ("tz", \.timeZone), ("about", \.about), ("approach", \.approach),
         ("format", \.format), ("rules", \.rules), ("ava", \.photo)]
    }

    private static func tariffs(_ prof: JSONValue?) -> [Tariff] {
        (prof?["prices"]?.array ?? []).compactMap(Tariff.init(json:))
            .sorted { ($0.count, $0.duration) < ($1.count, $1.duration) }
    }

    /// Страница для клиентов: пишем только то, что поменяли.
    private var page: JSONValue {
        let old = raw["prof"]
        var out = old ?? [:]
        for (key, field) in Self.pageFields where self[keyPath: field] != (old?[key]?.string ?? "") {
            out = out.setting([key: .string(self[keyPath: field])])
        }
        if tariffs != Self.tariffs(old) {
            // Порядок и незнакомые варианты сохраняем, новые добавляем в конец.
            var rest = tariffs
            var list: [JSONValue] = (old?["prices"]?.array ?? []).compactMap { item in
                guard let known = Tariff(json: item) else { return item }
                guard let i = rest.firstIndex(where: { $0.id == known.id }) else { return nil }
                return rest.remove(at: i).json
            }
            list += rest.map(\.json)
            out = out.setting(["prices": .array(list)])
        }
        return out
    }

    public var data: JSONValue {
        let old = Dictionary((raw["intake"]?["questions"]?.array ?? []).compactMap { q in q["id"]?.string.map { ($0, q) } },
                             uniquingKeysWith: { a, _ in a })
        let list = questions.map { (old[$0.id] ?? [:]).setting(["id": .string($0.id), "text": .string($0.text)]) }
        return raw.setting([
            "coachName": .string(coachName),
            "settings": settings,
            "intake": (raw["intake"] ?? [:]).setting(["on": .bool(intakeOn), "questions": .array(list)]),
            "prof": page,
        ])
    }
    public var change: Change { .put(id: "profile", kind: "profile", data: data) }
}
