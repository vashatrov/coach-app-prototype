import Foundation

/// Коды кабинетов и приглашений. Те же правила, что в веб-версии:
/// коуч `k` + 32 hex, клиент `c` + 32 hex; ссылки вида `…#coach=k…` и `…#join=c…`.
public enum Codes {
    static let site = "https://shatrovphoto.ru/coach-app-demo"
    /// Ссылка-приглашение для клиента.
    public static func inviteLink(_ code: String) -> String { "\(site)#join=\(code)" }
    /// Ссылка для входа коуча с другого устройства. Это ключ от всего кабинета.
    public static func coachLink(_ code: String) -> String { "\(site)#coach=\(code)" }

    public static func newCoachCode() -> String { "k" + randomHex(bytes: 16) }

    public static func randomHex(bytes: Int) -> String {
        (0..<bytes).map { _ in String(format: "%02x", UInt8.random(in: 0...255)) }.joined()
    }

    /// Достаёт код из того, что человек вставил: сам код или ссылку целиком.
    public static func extract(_ input: String, role: Role) -> String? {
        let text = input.trimmingCharacters(in: .whitespacesAndNewlines)
        let prefix = role == .coach ? "k" : "c"
        let marker = role == .coach ? "coach=" : "join="
        if let r = text.range(of: marker) {
            let code = text[r.upperBound...].prefix { $0.isLetter || $0.isNumber }
            return valid(String(code).lowercased(), prefix: prefix)
        }
        return valid(text.lowercased(), prefix: prefix)
    }

    static func valid(_ s: String, prefix: String) -> String? {
        guard s.hasPrefix(prefix), s.count >= 16 else { return nil }
        return s.dropFirst().allSatisfy(\.isHexDigit) ? s : nil
    }
}
