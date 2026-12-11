import SwiftUI
import Core
import DesignSystem

/// Коуч: четыре вкладки нового дизайна, профиль по аватару.
public struct CoachShell: View {
    let snapshot: SpaceSnapshot
    let account: Account
    let sync: SyncState
    let onProfile: () -> Void
    let onRefresh: () async -> Void

    public init(snapshot: SpaceSnapshot, account: Account, sync: SyncState,
                onProfile: @escaping () -> Void, onRefresh: @escaping () async -> Void) {
        self.snapshot = snapshot
        self.account = account
        self.sync = sync
        self.onProfile = onProfile
        self.onRefresh = onRefresh
    }

    enum Tab: Hashable { case today, clients, calendar, notes }
    @State private var tab: Tab = .today

    private var initials: String {
        Fmt.initials(snapshot.coachName.isEmpty ? account.name : snapshot.coachName)
    }

    public var body: some View {
        TabView(selection: $tab) {
            NavigationStack {
                TodayView(snapshot: snapshot, sync: sync, initials: initials, onProfile: onProfile, onRefresh: onRefresh)
            }
            .tabItem { Label("Сегодня", systemImage: "sun.max") }
            .tag(Tab.today)

            NavigationStack {
                ClientsView(snapshot: snapshot, sync: sync, initials: initials, onProfile: onProfile, onRefresh: onRefresh)
            }
            .tabItem { Label("Клиенты", systemImage: "person.2") }
            .tag(Tab.clients)

            NavigationStack {
                PlaceholderTab(title: "Календарь", soon: "Неделя, свободные окна и запись", package: "iOS-3",
                               icon: "calendar", initials: initials, onProfile: onProfile)
            }
            .tabItem { Label("Календарь", systemImage: "calendar") }
            .tag(Tab.calendar)

            NavigationStack {
                PlaceholderTab(title: "Заметки", soon: "Заметки к сессиям и о клиентах", package: "iOS-5",
                               icon: "note.text", initials: initials, onProfile: onProfile)
            }
            .tabItem { Label("Заметки", systemImage: "note.text") }
            .tag(Tab.notes)
        }
        .environment(\.symbolVariants, .none)
    }
}

struct PlaceholderTab: View {
    let title: String
    let soon: String
    let package: String
    let icon: String
    let initials: String
    let onProfile: () -> Void

    var body: some View {
        ScrollView {
            VStack(spacing: 20) {
                ScreenHeader(title) { ProfileButton(initials: initials, action: onProfile) }
                ComingSoon(soon, package: package, icon: icon)
            }
            .padding(.horizontal, 20)
        }
        .screenBackground()
        .hiddenNavigationBar()
    }
}
