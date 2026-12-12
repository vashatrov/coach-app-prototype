import SwiftUI
import Core
import DesignSystem
import SharedViews

/// Клиент: Главная / Задания / Дневник / Коуч, профиль по аватару.
public struct ClientShell: View {
    @Environment(Cabinet.self) private var cabinet
    let onProfile: () -> Void

    public init(onProfile: @escaping () -> Void) { self.onProfile = onProfile }

    enum Tab: Hashable { case home, tasks, diary, coach }
    @State private var tab: Tab = .home

    public var body: some View {
        TabView(selection: $tab) {
            page("Главная", "house", .home) { ClientHomeView(onProfile: onProfile, onTasks: { tab = .tasks }) }
            page("Задания", "checklist", .tasks) {
                ClientPlaceholder(title: "Задания", soon: "Задания, шаги и большие цели", package: "iOS-4", icon: "checklist", onProfile: onProfile)
            }
            page("Дневник", "book.closed", .diary) {
                ClientPlaceholder(title: "Дневник", soon: "Настроение и записи дня", package: "iOS-5", icon: "book.closed", onProfile: onProfile)
            }
            page("Коуч", "person.crop.circle", .coach) { CoachPageView(onProfile: onProfile) }
        }
        .notices()
    }

    private func page<C: View>(_ title: String, _ icon: String, _ tag: Tab, @ViewBuilder content: () -> C) -> some View {
        // Переход по значению: если запись отменили, открытый экран не подменится следующей.
        NavigationStack {
            content().navigationDestination(for: ClientRoute.self) { route in
                switch route {
                case .session(let id): ClientSessionView(sessionId: id)
                case .pastSessions: PastSessionsView()
                }
            }
        }
            .tabItem { Label { Text(title) } icon: { TabIcon(icon) } }
            .tag(tag)
    }
}

/// Экраны, которые открываются поверх вкладок клиента.
enum ClientRoute: Hashable {
    case session(String)
    case pastSessions
}

struct ClientPlaceholder: View {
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
