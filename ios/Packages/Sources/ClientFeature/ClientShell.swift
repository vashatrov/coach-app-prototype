import SwiftUI
import Core
import DesignSystem

/// Клиент: Главная / Задания / Дневник / Коуч, профиль по аватару.
public struct ClientShell: View {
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

    enum Tab: Hashable { case home, tasks, diary, coach }
    @State private var tab: Tab = .home

    private var me: ClientInfo? { snapshot.clients.first }
    private var myName: String { me?.name ?? account.name }
    private var coachName: String { snapshot.coachName.isEmpty ? account.coachName : snapshot.coachName }

    public var body: some View {
        TabView(selection: $tab) {
            NavigationStack {
                ClientHomeView(snapshot: snapshot, sync: sync, myName: myName, coachName: coachName,
                               onProfile: onProfile, onRefresh: onRefresh)
            }
            .tabItem { Label { Text("Главная") } icon: { Image(systemName: "house").environment(\.symbolVariants, .none) } }
            .tag(Tab.home)

            NavigationStack {
                ClientPlaceholder(title: "Задания", soon: "Задания, шаги и большие цели", package: "iOS-4",
                                  icon: "checklist", initials: Fmt.initials(myName), onProfile: onProfile)
            }
            .tabItem { Label { Text("Задания") } icon: { Image(systemName: "checklist").environment(\.symbolVariants, .none) } }
            .tag(Tab.tasks)

            NavigationStack {
                ClientPlaceholder(title: "Дневник", soon: "Настроение и записи дня", package: "iOS-5",
                                  icon: "book.closed", initials: Fmt.initials(myName), onProfile: onProfile)
            }
            .tabItem { Label { Text("Дневник") } icon: { Image(systemName: "book.closed").environment(\.symbolVariants, .none) } }
            .tag(Tab.diary)

            NavigationStack {
                CoachPageView(coachName: coachName, initials: Fmt.initials(myName), onProfile: onProfile)
            }
            .tabItem { Label { Text("Коуч") } icon: { Image(systemName: "person.crop.circle").environment(\.symbolVariants, .none) } }
            .tag(Tab.coach)
        }
    }
}

struct ClientHomeView: View {
    @Environment(\.palette) private var p
    let snapshot: SpaceSnapshot
    let sync: SyncState
    let myName: String
    let coachName: String
    let onProfile: () -> Void
    let onRefresh: () async -> Void

    private var firstName: String { myName.split(separator: " ").first.map(String.init) ?? myName }

    var body: some View {
        let upcoming = snapshot.upcoming()
        ScrollView {
            VStack(spacing: 16) {
                ScreenHeader("Здравствуйте, \(firstName)", subtitle: Fmt.longDay(Date())) {
                    ProfileButton(initials: Fmt.initials(myName), action: onProfile)
                }
                if case .failed(let message) = sync {
                    OfflineBanner(message)
                }
                if let next = upcoming.first {
                    Card(padding: 18) {
                        VStack(alignment: .leading, spacing: 10) {
                            HStack {
                                Text("Следующая сессия")
                                    .font(.subheadline)
                                    .foregroundStyle(p.secondary)
                                Spacer()
                                if next.status == .pending {
                                    Tag(next.waitingFor == .client ? "ждёт вашего ответа" : "коуч ещё не подтвердил",
                                        color: p.warning)
                                }
                            }
                            Text(Fmt.session(next))
                                .font(.cardTitle)
                            Text((next.online ? "Онлайн" : "Очно") + (coachName.isEmpty ? "" : " · \(coachName)"))
                                .font(.subheadline)
                                .foregroundStyle(p.secondary)
                        }
                    }
                } else {
                    Card {
                        EmptyState(icon: "calendar", title: "Записей пока нет",
                                   text: "Запись на сессию появится в пакете iOS-3")
                    }
                }
                ComingSoon("Нужно от вас, задания и настроение дня", package: "iOS-2", icon: "sparkles")
            }
            .padding(.horizontal, 20)
            .padding(.bottom, 24)
        }
        .refreshable { await onRefresh() }
        .screenBackground()
        .hiddenNavigationBar()
    }
}

struct CoachPageView: View {
    @Environment(\.palette) private var p
    let coachName: String
    let initials: String
    let onProfile: () -> Void

    var body: some View {
        ScrollView {
            VStack(spacing: 16) {
                ScreenHeader("Коуч") { ProfileButton(initials: initials, action: onProfile) }
                Card(padding: 20) {
                    HStack(spacing: 16) {
                        AvatarView(initials: Fmt.initials(coachName), size: 64)
                        VStack(alignment: .leading, spacing: 4) {
                            Text(coachName.isEmpty ? "Ваш коуч" : coachName)
                                .font(.cardTitle)
                            Text("Ваш коуч")
                                .font(.subheadline)
                                .foregroundStyle(p.secondary)
                        }
                    }
                }
                ComingSoon("О коуче, цены, правила и отзыв", package: "iOS-2", icon: "person.text.rectangle")
            }
            .padding(.horizontal, 20)
        }
        .screenBackground()
        .hiddenNavigationBar()
    }
}

struct ClientPlaceholder: View {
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
