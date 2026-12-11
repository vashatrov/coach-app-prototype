import Foundation

/// Одна запись из таблицы `ca_items`, как её отдают `ca_get` и `ca_client_get`.
public struct Row: Codable, Hashable, Sendable, Identifiable {
    public let id: String
    public let kind: String
    public let data: JSONValue?
    public let updated_at: String?

    public init(id: String, kind: String, data: JSONValue?, updated_at: String? = nil) {
        self.id = id
        self.kind = kind
        self.data = data
        self.updated_at = updated_at
    }

    /// Поле из `data`, или `.null`, если его нет.
    public subscript(key: String) -> JSONValue { data?[key] ?? .null }
}

/// Строка из `ca_links_list`: какой код приглашения у какого клиента.
public struct LinkRow: Codable, Hashable, Sendable {
    public let client_id: String
    public let ccode: String
    public init(client_id: String, ccode: String) {
        self.client_id = client_id
        self.ccode = ccode
    }
}
