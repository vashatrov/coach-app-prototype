import SwiftUI
import Core
import DesignSystem
import SharedViews
import TasksFeature
import NotesFeature

/// Экраны, которые открываются поверх вкладок коуча.
enum CoachRoute: Hashable {
    case client(String)
    case about(String)
    case feed
    case sessions(clientId: String?, past: Bool)
    case session(String)
    case stats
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
                CalendarView(onProfile: onProfile)
            }
            page("Заметки", "note.text", .notes) {
                NotesTab(onProfile: onProfile)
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
                case .sessions(let id, let past): SessionsView(clientId: id, past: past)
                case .session(let id): SessionView(sessionId: id)
                case .stats: StatsView()
                }
            }
            .workDestinations()
            .noteDestinations { place in
                switch place {
                case .session(let id): SessionView(sessionId: id)
                case .client(let id): ClientCardView(clientId: id)
                case .about(let id): AboutClientView(clientId: id)
                }
            }
        }
        .tabItem { Label { Text(title) } icon: { TabIcon(icon) } }
        .tag(tag)
    }
}

/// «Заметки»: свои и те, которыми поделились клиенты.
struct NotesTab: View {
    @Environment(Cabinet.self) private var cabinet
    let onProfile: () -> Void

    var body: some View {
        Screen {
            ScreenHeader("Заметки") {
                NewNoteButton()
                ProfileButton(action: onProfile)
            }
            NotesList()
        }
        .scrollDismissesKeyboard(.immediately)
        .hiddenNavigationBar()
    }
}
