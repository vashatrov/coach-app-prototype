import SwiftUI
import Core
import DesignSystem
import SharedViews
import TasksFeature
import NotesFeature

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
                ClientTasksView(onProfile: onProfile)
            }
            page("Дневник", "book.closed", .diary) {
                DiaryTab(onProfile: onProfile)
            }
            page("Коуч", "person.crop.circle", .coach) { CoachPageView(onProfile: onProfile) }
        }
        .notices()
        .sheet(item: Bindable(cabinet).reflecting) { GoalSummarySheet(goalId: $0.id) }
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
            .workDestinations()
            .noteDestinations { place in
                // У клиента свои заметки и отзывы ведут только к его сессиям.
                if case .session(let id) = place { ClientSessionView(sessionId: id) }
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

/// «Задания»: большие цели с заданиями, свои задания, архив и статистика.
struct ClientTasksView: View {
    @Environment(Cabinet.self) private var cabinet
    let onProfile: () -> Void

    var body: some View {
        Screen {
            ScreenHeader("Задания") { ProfileButton(initials: Fmt.initials(cabinet.myName), action: onProfile) }
            if let me = cabinet.me { ClientWork(clientId: me.id) }
        }
        .keepsTicked()
        .hiddenNavigationBar()
    }
}

/// «Дневник»: настроение и записи дня, рядом свои заметки.
struct DiaryTab: View {
    @Environment(Cabinet.self) private var cabinet
    let onProfile: () -> Void
    @State private var notes = false

    var body: some View {
        Screen {
            ScreenHeader("Дневник") {
                if notes { NewNoteButton() }
                ProfileButton(initials: Fmt.initials(cabinet.myName), action: onProfile)
            }
            Picker("Раздел", selection: $notes) {
                Text("Записи дня").tag(false)
                Text("Заметки").tag(true)
            }
            .pickerStyle(.segmented)
            if notes { NotesList() } else { DiaryView() }
        }
        .scrollDismissesKeyboard(.immediately)
        .hiddenNavigationBar()
    }
}
