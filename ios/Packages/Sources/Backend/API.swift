import Foundation
import Core

public struct BackendConfig: Sendable {
    public let url: URL
    public let key: String

    public init(url: URL, key: String) {
        self.url = url
        self.key = key
    }

    /// Тестовый сервер прототипа (только тестовые данные). Ключ публичный, тот же, что в app.js.
    public static let test = BackendConfig(
        url: URL(string: "https://gslgggiricazluyinvqj.supabase.co")!,
        key: "sb_publishable_5D0xql2UX91MEr7_f_QOBw_ic0ZNXN2"
    )
}

public enum BackendError: LocalizedError, Equatable {
    case network
    case server(String)
    case notFound(String)

    public var errorDescription: String? {
        switch self {
        case .network: return "Нет связи с сервером. Проверьте интернет или VPN"
        case .server(let m): return "Сервер ответил ошибкой: \(m)"
        case .notFound(let m): return m
        }
    }
}

/// Вызовы прежних функций `ca_*` на сервере Supabase. Те же запросы, что делает веб-версия.
public final class API: Sendable {
    public let config: BackendConfig
    private let session: URLSession

    public init(config: BackendConfig = .test, session: URLSession = .shared) {
        self.config = config
        self.session = session
    }

    private func call(_ fn: String, _ body: [String: JSONValue]) async throws -> Data {
        var req = URLRequest(url: config.url.appendingPathComponent("rest/v1/rpc/\(fn)"))
        req.httpMethod = "POST"
        req.setValue(config.key, forHTTPHeaderField: "apikey")
        req.setValue("application/json", forHTTPHeaderField: "Content-Type")
        let payload = try JSONEncoder().encode(body)
        req.httpBody = payload
        // Фото по медленной связи уходит дольше.
        req.timeoutInterval = payload.count > 100_000 ? 90 : 20
        let data: Data
        let response: URLResponse
        do {
            (data, response) = try await session.data(for: req)
        } catch {
            throw BackendError.network
        }
        let status = (response as? HTTPURLResponse)?.statusCode ?? 0
        guard (200..<300).contains(status) else {
            let message = (try? JSONDecoder().decode(JSONValue.self, from: data))?["message"]?.string
            throw BackendError.server(message ?? "HTTP \(status)")
        }
        return data
    }

    private func decode<T: Decodable>(_ type: T.Type, _ data: Data) throws -> T {
        do {
            return try JSONDecoder().decode(T.self, from: data)
        } catch {
            throw BackendError.server("непонятный ответ")
        }
    }

    // MARK: чтение

    public func coachRows(code: String) async throws -> [Row] {
        try decode([Row].self, await call("ca_get", ["p_code": .string(code)]))
    }

    public func links(code: String) async throws -> [String: String] {
        let rows = try decode([LinkRow].self, await call("ca_links_list", ["p_code": .string(code)]))
        var map: [String: String] = [:]
        for l in rows { map[l.client_id] = l.ccode }
        return map
    }

    public func clientRows(ccode: String) async throws -> [Row] {
        try decode([Row].self, await call("ca_client_get", ["p_ccode": .string(ccode)]))
    }

    /// Всё для одного входа: строки и (у коуча) коды приглашений.
    public func load(_ account: Account) async throws -> (rows: [Row], links: [String: String]) {
        switch account.role {
        case .coach:
            async let rows = coachRows(code: account.code)
            async let links = links(code: account.code)
            return try await (rows, links)
        case .client:
            return (try await clientRows(ccode: account.code), [:])
        }
    }

    /// Полное фото к заданию. В общем ответе только уменьшенная копия.
    public func photo(_ account: Account, id: String) async throws -> String {
        let data: Data
        switch account.role {
        case .coach: data = try await call("ca_img", ["p_code": .string(account.code), "p_id": .string(id)])
        case .client: data = try await call("ca_client_img", ["p_ccode": .string(account.code), "p_id": .string(id)])
        }
        return try decode(JSONValue.self, data).string ?? ""
    }

    // MARK: запись

    public func createSpace(code: String) async throws {
        _ = try await call("ca_create_space", ["p_code": .string(code)])
    }

    /// Код приглашения клиента: сервер вернёт прежний, если он уже есть.
    public func invite(_ account: Account, clientId: String) async throws -> String {
        let data = try await call("ca_invite", ["p_code": .string(account.code), "p_client_id": .string(clientId),
                                                "p_new": .string("c" + Codes.randomHex(bytes: 16))])
        guard let code = try decode(JSONValue.self, data).string else { throw BackendError.server("непонятный ответ") }
        return code
    }

    public func send(_ change: Change, for account: Account) async throws {
        switch change {
        case .put(let id, let kind, let data): try await put(account, id: id, kind: kind, data: data)
        case .delete(let id): try await delete(account, id: id)
        }
    }

    public func put(_ account: Account, id: String, kind: String, data: JSONValue) async throws {
        switch account.role {
        case .coach:
            _ = try await call("ca_put", ["p_code": .string(account.code), "p_id": .string(id), "p_kind": .string(kind), "p_data": data])
        case .client:
            _ = try await call("ca_client_put", ["p_ccode": .string(account.code), "p_id": .string(id), "p_kind": .string(kind), "p_data": data])
        }
    }

    public func delete(_ account: Account, id: String) async throws {
        switch account.role {
        case .coach:
            _ = try await call("ca_del", ["p_code": .string(account.code), "p_id": .string(id)])
        case .client:
            _ = try await call("ca_client_del", ["p_ccode": .string(account.code), "p_id": .string(id)])
        }
    }
}
