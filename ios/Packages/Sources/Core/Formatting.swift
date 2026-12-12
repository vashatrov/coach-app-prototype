import Foundation

public enum DateParse {
    private static let isoFrac: ISO8601DateFormatter = {
        let f = ISO8601DateFormatter()
        f.formatOptions = [.withInternetDateTime, .withFractionalSeconds]
        return f
    }()
    private static let iso: ISO8601DateFormatter = {
        let f = ISO8601DateFormatter()
        f.formatOptions = [.withInternetDateTime]
        return f
    }()

    /// Даты на сервере пишет JavaScript `toISOString()`: `2026-12-12T07:00:00.000Z`.
    public static func parse(_ s: String?) -> Date? {
        guard let s, !s.isEmpty else { return nil }
        if let d = isoFrac.date(from: s) { return d }
        if let d = iso.date(from: s) { return d }
        let f = DateFormatter()
        f.locale = Locale(identifier: "en_US_POSIX")
        f.timeZone = .current
        for format in ["yyyy-MM-dd'T'HH:mm:ss.SSS", "yyyy-MM-dd'T'HH:mm:ss", "yyyy-MM-dd'T'HH:mm", "yyyy-MM-dd"] {
            f.dateFormat = format
            if let d = f.date(from: s) { return d }
        }
        return nil
    }

    /// Отметка «когда меняли». Нечитаемую дату не теряем: при записи она останется как была (`JSONValue.date`).
    static func stamp(_ s: String?) -> Date? { parse(s) ?? (s?.isEmpty == false ? .distantPast : nil) }

    public static func string(_ d: Date) -> String { isoFrac.string(from: d) }
}

/// Даты и время по-русски, как в веб-версии.
public enum Fmt {
    static let ru = Locale(identifier: "ru_RU")

    private static func make(_ template: String) -> DateFormatter {
        let f = DateFormatter()
        f.locale = ru
        f.dateFormat = template
        return f
    }
    private static let dayMonth = make("d MMMM")
    private static let monthYear = make("LLLL yyyy")
    private static let weekdayDayMonth = make("EEEE, d MMMM")
    private static let shortWeekday = make("EE")
    private static let time = make("HH:mm")

    /// «12 декабря».
    public static func dayMonth(_ d: Date) -> String { dayMonth.string(from: d) }
    /// «Декабрь 2026».
    public static func monthYear(_ d: Date) -> String { capitalized(monthYear.string(from: d)) }

    public static func time(_ d: Date) -> String { time.string(from: d) }
    public static func range(_ s: Session) -> String { "\(time(s.date))–\(time(s.end))" }

    /// «Сегодня», «Завтра» или «пт, 12 декабря».
    public static func day(_ d: Date, now: Date = Date(), calendar: Calendar = .current) -> String {
        if calendar.isDate(d, inSameDayAs: now) { return "Сегодня" }
        if let t = calendar.date(byAdding: .day, value: 1, to: now), calendar.isDate(d, inSameDayAs: t) { return "Завтра" }
        return "\(shortWeekday.string(from: d)), \(dayMonth.string(from: d))"
    }

    /// «Пятница, 12 декабря».
    public static func longDay(_ d: Date) -> String {
        let s = weekdayDayMonth.string(from: d)
        return s.prefix(1).uppercased() + s.dropFirst()
    }

    public static func session(_ s: Session, now: Date = Date()) -> String {
        "\(day(s.date, now: now)), \(range(s))"
    }

    /// Русское склонение: plural(1, "клиент", "клиента", "клиентов").
    public static func plural(_ n: Int, _ one: String, _ few: String, _ many: String) -> String {
        let m10 = n % 10, m100 = n % 100
        if m10 == 1 && m100 != 11 { return one }
        if (2...4).contains(m10) && !(12...14).contains(m100) { return few }
        return many
    }

    public static func initials(_ name: String) -> String {
        let parts = name.split(separator: " ").prefix(2)
        let letters = parts.compactMap { $0.first.map { String($0).uppercased() } }.joined()
        return letters.isEmpty ? "?" : letters
    }

    private static let shortMonth = make("d MMM")

    /// «12 дек».
    public static func shortDay(_ d: Date) -> String {
        shortMonth.string(from: d).replacingOccurrences(of: ".", with: "")
    }
    /// «12 дек 10:00».
    public static func stamp(_ d: Date) -> String { "\(shortDay(d)) \(time(d))" }
    /// «пт, 12 декабря», без «Сегодня» и «Завтра»: для текстов, которые живут дольше одного дня.
    public static func date(_ d: Date) -> String { "\(shortWeekday.string(from: d)), \(dayMonth.string(from: d))" }
    /// «пт, 12 декабря, 10:00–11:00».
    public static func dated(_ s: Session) -> String { "\(date(s.date)), \(range(s))" }
    /// «Сегодня, 10:00», «Завтра, 10:00» или «пт, 12 декабря, 10:00».
    public static func when(_ d: Date, now: Date = Date()) -> String { "\(day(d, now: now)), \(time(d))" }

    /// «1 ч 30 мин».
    public static func duration(_ minutes: Int) -> String {
        let h = minutes / 60, m = minutes % 60
        let parts = [h > 0 ? "\(h) ч" : nil, m > 0 ? "\(m) мин" : nil].compactMap { $0 }
        return parts.isEmpty ? "0 мин" : parts.joined(separator: " ")
    }

    /// «1,5» часа из минут.
    public static func hours(_ minutes: Int) -> String {
        let tenths = Int((Double(minutes) / 6).rounded())
        return tenths % 10 == 0 ? "\(tenths / 10)" : "\(tenths / 10),\(tenths % 10)"
    }

    /// «22 000 ₽».
    public static func rub(_ value: Double) -> String {
        let digits = String(Int(value.rounded()))
        var out = ""
        for (i, ch) in digits.enumerated() {
            if i > 0 && (digits.count - i) % 3 == 0 && out != "-" { out.append("\u{00A0}") }
            out.append(ch)
        }
        return out + "\u{00A0}₽"
    }

    public static func capitalized(_ s: String) -> String { s.prefix(1).uppercased() + s.dropFirst() }

    public static func firstLine(_ s: String) -> String {
        let t = s.trimmingCharacters(in: .whitespacesAndNewlines)
        return t.split(separator: "\n", maxSplits: 1).first.map(String.init) ?? t
    }

    private static let cities: [(id: String, name: String)] = [
        ("Europe/Kaliningrad", "Калининград"), ("Europe/Moscow", "Москва"), ("Europe/Samara", "Самара"),
        ("Asia/Yekaterinburg", "Екатеринбург"), ("Asia/Omsk", "Омск"), ("Asia/Novosibirsk", "Новосибирск"),
        ("Asia/Krasnoyarsk", "Красноярск"), ("Asia/Irkutsk", "Иркутск"), ("Asia/Yakutsk", "Якутск"),
        ("Asia/Vladivostok", "Владивосток"), ("Asia/Magadan", "Магадан"), ("Asia/Kamchatka", "Камчатка"),
    ]

    /// Пояса для выбора: города России, выбранный сейчас и пояс телефона.
    public static func zoneChoices(_ current: String, local: String = TimeZone.current.identifier) -> [String] {
        var list = cities.map(\.id)
        for id in [current, local] where !id.isEmpty && !list.contains(id) { list.append(id) }
        return list
    }

    /// Куда ведёт контакт: Telegram, сайт или звонок. nil, если это просто текст.
    public static func contactURL(_ text: String) -> URL? {
        let v = text.trimmingCharacters(in: .whitespacesAndNewlines)
        if v.range(of: "^@[A-Za-z0-9_]{3,}$", options: .regularExpression) != nil { return URL(string: "https://t.me/" + v.dropFirst()) }
        if v.hasPrefix("https://") || v.hasPrefix("http://") { return URL(string: v) }
        let digits = v.filter { $0.isASCII && ($0.isNumber || $0 == "+") }
        guard digits.count >= 10, v.range(of: "^[0-9+\\s()-]+$", options: .regularExpression) != nil else { return nil }
        return URL(string: "tel:" + digits)
    }

    /// «Москва (UTC+3)».
    public static func zone(_ id: String, now: Date = Date()) -> String {
        guard !id.isEmpty else { return "" }
        let city = cities.first { $0.id == id }?.name ?? id.split(separator: "/").last.map { $0.replacingOccurrences(of: "_", with: " ") } ?? id
        guard let z = TimeZone(identifier: id) else { return city }
        let h = Int((Double(z.secondsFromGMT(for: now)) / 3600).rounded())
        return "\(city) (UTC\(h >= 0 ? "+" : "−")\(abs(h)))"
    }

    /// «Новосибирск (UTC+7) · сейчас 14:05 · на 4 ч позже вас».
    public static func zoneNow(_ id: String, now: Date = Date(), local: TimeZone = .current) -> String {
        guard let z = TimeZone(identifier: id) else { return zone(id, now: now) }
        let f = make("HH:mm")
        f.timeZone = z
        var text = "\(zone(id, now: now)) · сейчас \(f.string(from: now))"
        let diff = Int((Double(z.secondsFromGMT(for: now) - local.secondsFromGMT(for: now)) / 3600).rounded())
        if diff != 0 { text += " · на \(abs(diff)) ч \(diff > 0 ? "позже" : "раньше") вас" }
        return text
    }
}
