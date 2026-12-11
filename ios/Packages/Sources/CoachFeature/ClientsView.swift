import SwiftUI
import Core
import DesignSystem

/// «Клиенты»: поиск, активные и архив. Карточка клиента придёт в пакете iOS-2.
struct ClientsView: View {
    @Environment(\.palette) private var p
    let snapshot: SpaceSnapshot
    let sync: SyncState
    let initials: String
    let onProfile: () -> Void
    let onRefresh: () async -> Void

    @State private var query = ""
    @State private var archive = false

    private var list: [ClientInfo] {
        let base = archive ? snapshot.archivedClients : snapshot.activeClients
        let q = query.trimmingCharacters(in: .whitespaces)
        return q.isEmpty ? base : base.filter { $0.name.localizedCaseInsensitiveContains(q) }
    }

    var body: some View {
        ScrollView {
            VStack(spacing: 16) {
                ScreenHeader("Клиенты", subtitle: "\(snapshot.activeClients.count) \(Fmt.plural(snapshot.activeClients.count, "активный", "активных", "активных"))") {
                    ProfileButton(initials: initials, action: onProfile)
                }
                if case .failed(let message) = sync {
                    OfflineBanner(message)
                }
                HStack(spacing: 8) {
                    Image(systemName: "magnifyingglass").foregroundStyle(p.tertiary)
                    TextField("Поиск", text: $query)
                        .autocorrectionDisabled()
                }
                .fieldStyle()

                Picker("", selection: $archive) {
                    Text("Активные").tag(false)
                    Text("Архив").tag(true)
                }
                .pickerStyle(.segmented)

                if list.isEmpty {
                    Card {
                        EmptyState(icon: archive ? "archivebox" : "person.2",
                                   title: query.isEmpty ? (archive ? "Архив пуст" : "Клиентов пока нет") : "Никого не нашли")
                    }
                } else {
                    Card(padding: 12) {
                        LazyVStack(spacing: 0) {
                            ForEach(Array(list.enumerated()), id: \.element.id) { i, c in
                                if i > 0 { RowDivider(inset: 52) }
                                NavigationLink {
                                    ClientCardPlaceholder(client: c, snapshot: snapshot)
                                } label: {
                                    ListRow(c.name, subtitle: subtitle(for: c)) {
                                        AvatarView(initials: Fmt.initials(c.name), size: 40)
                                    }
                                }
                                .buttonStyle(.plain)
                            }
                        }
                    }
                }
            }
            .padding(.horizontal, 20)
            .padding(.bottom, 24)
        }
        .refreshable { await onRefresh() }
        .scrollDismissesKeyboard(.immediately)
        .screenBackground()
        .hiddenNavigationBar()
    }

    private func subtitle(for c: ClientInfo) -> String {
        if let s = snapshot.upcoming(clientId: c.id).first {
            return Fmt.session(s)
        }
        return "Нет записей"
    }
}

struct ClientCardPlaceholder: View {
    @Environment(\.palette) private var p
    let client: ClientInfo
    let snapshot: SpaceSnapshot

    var body: some View {
        ScrollView {
            VStack(spacing: 16) {
                VStack(spacing: 10) {
                    AvatarView(initials: Fmt.initials(client.name), size: 76)
                    Text(client.name).font(.screenTitle).multilineTextAlignment(.center)
                    if !client.contact.isEmpty {
                        Text(client.contact).font(.subheadline).foregroundStyle(p.secondary)
                    }
                }
                .frame(maxWidth: .infinity)
                .padding(.top, 8)

                if let s = snapshot.upcoming(clientId: client.id).first {
                    NextSessionCard(session: s, name: client.name, showsClient: false)
                }
                ComingSoon("Обзор · Сессии · Цели · Заметки", package: "iOS-2", icon: "rectangle.stack")
            }
            .padding(.horizontal, 20)
            .padding(.bottom, 24)
        }
        .screenBackground()
        .inlineNavigationTitle()
    }
}
