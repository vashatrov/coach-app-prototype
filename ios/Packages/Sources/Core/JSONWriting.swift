import Foundation

// Запись поверх исходного JSON: модель меняет только свои поля,
// а незнакомые (например, добавленные веб-версией позже) остаются как были.
public extension JSONValue {
    /// Новые значения поверх старых. `nil` убирает поле, `.null` записывает null.
    func setting(_ fields: [String: JSONValue?]) -> JSONValue {
        var o = object ?? [:]
        for (key, value) in fields {
            if let value { o[key] = value } else { o.removeValue(forKey: key) }
        }
        return .object(o)
    }

    /// Дата для записи. Если она не менялась, оставляем исходную строку:
    /// сервер сравнивает даты как текст и иначе решил бы, что сессию перенесли.
    static func date(_ d: Date?, keeping raw: JSONValue?) -> JSONValue {
        guard let d else { return .null }
        if d == .distantPast { return raw ?? .null }
        if let raw, let old = DateParse.parse(raw.string), abs(old.timeIntervalSince(d)) < 0.001 { return raw }
        return .string(DateParse.string(d))
    }

    static func text(_ s: String?) -> JSONValue { s.map(JSONValue.string) ?? .null }
    static func strings(_ list: [String]) -> JSONValue { .array(list.map(JSONValue.string)) }

    /// Непустая строка или nil (как `x || null` в JavaScript).
    var nonEmpty: String? { string.flatMap { $0.isEmpty ? nil : $0 } }
    var stringList: [String] { array?.compactMap(\.string) ?? [] }
}

/// Запись, которую нужно отправить на сервер. Сначала она применяется к строкам
/// на телефоне (экран меняется сразу), потом уходит в `ca_put` / `ca_del`.
public enum Change: Hashable, Sendable {
    case put(id: String, kind: String, data: JSONValue)
    case delete(id: String)

    public var rowId: String {
        switch self {
        case .put(let id, _, _): return id
        case .delete(let id): return id
        }
    }
}

public extension Array where Element == Row {
    func applying(_ changes: [Change]) -> [Row] {
        var rows = self
        for change in changes {
            let i = rows.firstIndex { $0.id == change.rowId }
            switch change {
            case .put(let id, let kind, let data):
                let row = Row(id: id, kind: kind, data: data, updated_at: i.map { rows[$0].updated_at } ?? nil)
                if let i { rows[i] = row } else { rows.append(row) }
            case .delete:
                if let i { rows.remove(at: i) }
            }
        }
        return rows
    }
}

public enum NewId {
    public static func make() -> String { "i" + Codes.randomHex(bytes: 8) }
}
