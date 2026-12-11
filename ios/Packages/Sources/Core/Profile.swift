import Foundation

/// Профиль нового кабинета: те же значения по умолчанию, что в веб-версии (`createSpace`).
public enum NewCabinet {
    public static let intakeQuestions = [
        "С каким запросом вы приходите? Что хотите изменить в своей жизни или работе?",
        "Как вы поймёте, что коучинг сработал? Какой результат хотите увидеть через 3 месяца?",
        "Что вы уже пробовали, чтобы с этим справиться?",
        "Что важно знать коучу о вас и удобном формате работы?",
    ]

    public static func profile(coachName: String, weekId: String = "i" + Codes.randomHex(bytes: 6)) -> JSONValue {
        let questions: [JSONValue] = intakeQuestions.enumerated().map { i, t in
            ["id": .string("q\(i + 1)"), "text": .string(t)]
        }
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

public struct WeekRule: Hashable, Sendable {
    /// Дни недели: 0 это понедельник.
    public var days: [Int]
    public var from: String
    public var to: String
    public var lunch: TimeSpan?

    init?(json: JSONValue) {
        guard let from = json["from"]?.nonEmpty, let to = json["to"]?.nonEmpty else { return nil }
        days = (json["days"]?.array ?? []).compactMap(\.int)
        self.from = from
        self.to = to
        lunch = TimeSpan(json: json["brk"])
    }
}

/// Вариант стоимости: разовая сессия (count = 1) или пакет.
public struct Tariff: Identifiable, Hashable, Sendable {
    public let id: String
    public var name: String
    public var count: Int
    public var duration: Int
    public var price: Double

    init?(json: JSONValue) {
        guard let price = json["price"]?.double, price > 0, let n = json["n"]?.int, n > 0 else { return nil }
        self.price = price
        count = n
        duration = json["dur"]?.int ?? 60
        name = json["name"]?.string ?? ""
        id = json["id"]?.string ?? "\(n)-\(duration)-\(price)"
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
/// Расписание и цены здесь только читаются (меняться будут в iOS-3), поэтому остаются в `raw` как есть.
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
    public var raw: JSONValue = [:]

    public init() {}

    init(row r: Row) {
        func positive(_ v: JSONValue?, _ fallback: Int) -> Int { v?.int.flatMap { $0 > 0 ? $0 : nil } ?? fallback }
        raw = r.data ?? [:]
        coachName = r["coachName"].string ?? ""
        let settings = r["settings"], prof = r["prof"], intake = r["intake"]
        duration = positive(settings["duration"], 60)
        buffer = positive(settings["buffer"], 0)
        maxMinutes = positive(settings["maxM"], 0)
        week = (settings["week"]?.array ?? []).compactMap(WeekRule.init(json:))
        intakeOn = intake["on"]?.truthy ?? false
        questions = (intake["questions"]?.array ?? []).compactMap { q in
            q["id"]?.string.map { IntakeQuestion(id: $0, text: q["text"]?.string ?? "") }
        }
        contact = prof["contact"]?.string ?? ""
        timeZone = prof["tz"]?.string ?? ""
        about = prof["about"]?.string ?? ""
        approach = prof["approach"]?.string ?? ""
        format = prof["format"]?.string ?? ""
        priceText = prof["price"]?.string ?? ""
        rules = prof["rules"]?.string ?? ""
        tariffs = (prof["prices"]?.array ?? []).compactMap(Tariff.init(json:))
            .sorted { ($0.count, $0.duration) < ($1.count, $1.duration) }
    }

    public var data: JSONValue {
        let old = Dictionary((raw["intake"]?["questions"]?.array ?? []).compactMap { q in q["id"]?.string.map { ($0, q) } },
                             uniquingKeysWith: { a, _ in a })
        let list = questions.map { (old[$0.id] ?? [:]).setting(["id": .string($0.id), "text": .string($0.text)]) }
        return raw.setting([
            "coachName": .string(coachName),
            "intake": (raw["intake"] ?? [:]).setting(["on": .bool(intakeOn), "questions": .array(list)]),
            "prof": (raw["prof"] ?? [:]).setting(["about": .string(about)]),
        ])
    }
    public var change: Change { .put(id: "profile", kind: "profile", data: data) }
}
