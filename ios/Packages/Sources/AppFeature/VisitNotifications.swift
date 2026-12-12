import Foundation
import UserNotifications
import Core

/// Напоминания «Придёте?» на телефоне клиента. Сервер в этом не участвует:
/// план пересчитывается при каждом обновлении данных.
enum VisitNotifications {
    private static func prefix(_ a: Account) -> String { "visit-\(a.clientId ?? a.id)-" }

    static func update(_ account: Account, _ plan: [VisitReminder]) {
        Task {
            let center = UNUserNotificationCenter.current()
            // Разрешение спрашиваем один раз, при первом входе клиента; дальше система отвечает сама.
            if account.role == .client {
                guard (try? await center.requestAuthorization(options: [.alert, .sound])) == true else { return }
            }
            let start = prefix(account)
            let wanted = Dictionary(plan.map { (start + $0.sessionId, $0) }, uniquingKeysWith: { a, _ in a })
            let old = await center.pendingNotificationRequests().map(\.identifier).filter { $0.hasPrefix(start) && wanted[$0] == nil }
            center.removePendingNotificationRequests(withIdentifiers: old)
            for (id, r) in wanted {
                let content = UNMutableNotificationContent()
                content.title = r.title
                content.body = r.body
                content.sound = .default
                let when = Calendar.current.dateComponents([.year, .month, .day, .hour, .minute], from: r.at)
                // Тот же id: новое напоминание заменяет старое.
                try? await center.add(UNNotificationRequest(identifier: id, content: content,
                                                            trigger: UNCalendarNotificationTrigger(dateMatching: when, repeats: false)))
            }
        }
    }
}
