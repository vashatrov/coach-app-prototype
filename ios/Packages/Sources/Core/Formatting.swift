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
    private static let weekdayDayMonth = make("EEEE, d MMMM")
    private static let shortWeekday = make("EE")
    private static let time = make("HH:mm")

    public static func time(_ d: Date) -> String { time.string(from: d) }
    public static func range(_ s: SessionInfo) -> String { "\(time(s.date))–\(time(s.end))" }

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

    public static func session(_ s: SessionInfo, now: Date = Date()) -> String {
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
}
