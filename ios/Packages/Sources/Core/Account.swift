import Foundation

public enum Role: String, Codable, Sendable {
    case coach
    case client
}

/// Вход в приложение: кабинет коуча (код `k…`) или приглашение клиента (код `c…`).
/// На одном телефоне можно держать несколько входов и переключаться, как в веб-версии.
public struct Account: Codable, Hashable, Identifiable, Sendable {
    public var id: String { code }
    public var role: Role
    public var code: String
    public var clientId: String?
    public var name: String
    public var coachName: String

    public init(role: Role, code: String, clientId: String? = nil, name: String, coachName: String = "") {
        self.role = role
        self.code = code
        self.clientId = clientId
        self.name = name
        self.coachName = coachName
    }

    /// Каналы Realtime, по которым приходит сигнал «что-то изменилось».
    public func channels(links: [String: String]) -> [String] {
        switch role {
        case .coach: return ["ca:\(code)"] + links.values.sorted().map { "ca:\($0)" }
        case .client: return ["ca:\(code)"]
        }
    }
}
