import SwiftUI
import Core
import DesignSystem
import SharedViews

/// Экраны, которые открываются поверх вкладок коуча.
enum CoachRoute: Hashable {
    case client(String)
    case about(String)
    case feed
    case tasks(String)
    case sessions(clientId: String?, past: Bool)
}

/// Коуч: четыре вкладки нового дизайна, профиль по аватару.
public struct CoachShell: View {
    @Environment(Cabinet.self) private var cabinet
    let onProfile: () -> Void

    public init(onProfile: @escaping () -> Void) { self.onProfile = onProfile }

    enum Tab: Hashable { case today, clients, calendar, notes }
    @State private var tab: Tab = .today

    public var body: some View {
        TabView(selection: $tab) {
            page("Сегодня", "sun.max", .today) { TodayView(onProfile: onProfile) }
            page("Клиенты", "person.2", .clients) { ClientsView(onProfile: onProfile) }
            page("Календарь", "calendar", .calendar) {
                PlaceholderTab(title: "Календарь", soon: "Неделя, свободные окна и запись", package: "iOS-3",
                               icon: "calendar", onProfile: onProfile)
            }
            page("Заметки", "note.text", .notes) {
                PlaceholderTab(title: "Заметки", soon: "Заметки к сессиям и о клиентах", package: "iOS-5",
                               icon: "note.text", onProfile: onProfile)
            }
        }
        .notices()
    }

    private func page<C: View>(_ title: String, _ icon: String, _ tag: Tab, @ViewBuilder content: () -> C) -> some View {
        NavigationStack {
            content().navigationDestination(for: CoachRoute.self) { route in
                switch route {
                case .client(let id): ClientCardView(clientId: id)
                case .about(let id): AboutClientView(clientId: id)
                case .feed: FeedView()
                case .tasks(let id): AllTasksView(clientId: id)
                case .sessions(let id, let past): SessionsView(clientId: id, past: past)
                }
            }
        }
        .tabItem { Label { Text(title) } icon: { TabIcon(icon) } }
        .tag(tag)
    }
}

struct PlaceholderTab: View {
    @Environment(Cabinet.self) private var cabinet
    let title: String
    let soon: String
    let package: String
    let icon: String
    let onProfile: () -> Void

    var body: some View {
        Screen(spacing: 20) {
            ScreenHeader(title) { ProfileButton(initials: Fmt.initials(cabinet.myName), action: onProfile) }
            ComingSoon(soon, package: package, icon: icon)
        }
        .hiddenNavigationBar()
    }
}
