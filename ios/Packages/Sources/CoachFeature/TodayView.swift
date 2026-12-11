import SwiftUI
import Core
import DesignSystem

/// «Сегодня»: следующая сессия, «Нужно решить», ближайшие сессии.
/// В пакете iOS-1 только показываем; кнопки действий появятся в iOS-2 и iOS-3.
struct TodayView: View {
    @Environment(\.palette) private var p
    let snapshot: SpaceSnapshot
    let sync: SyncState
    let initials: String
    let onProfile: () -> Void
    let onRefresh: () async -> Void

    var body: some View {
        let upcoming = snapshot.upcoming()
        let requests = snapshot.requests(waitingFor: .coach)
        ScrollView {
            VStack(spacing: 16) {
                ScreenHeader("Сегодня", subtitle: Fmt.longDay(Date())) {
                    ProfileButton(initials: initials, action: onProfile)
                }
                if case .failed(let message) = sync {
                    OfflineBanner(message)
                }

                if let next = upcoming.first(where: { $0.status == .confirmed }) ?? upcoming.first {
                    NextSessionCard(session: next, name: snapshot.client(next.clientId)?.name ?? "Клиент")
                } else {
                    Card {
                        EmptyState(icon: "calendar.badge.plus", title: "Сессий пока нет",
                                   text: snapshot.clients.isEmpty ? "Добавьте первого клиента в веб-версии, скоро и здесь" : nil)
                    }
                }

                if !requests.isEmpty {
                    SectionLabel("Нужно решить")
                    Card(padding: 12) {
                        VStack(spacing: 0) {
                            ForEach(Array(requests.enumerated()), id: \.element.id) { i, s in
                                if i > 0 { RowDivider(inset: 52) }
                                let name = snapshot.client(s.clientId)?.name ?? "Клиент"
                                ListRow(name, subtitle: "Запрос на запись · " + Fmt.session(s), showsChevron: false) {
                                    AvatarView(initials: Fmt.initials(name), size: 40)
                                }
                            }
                        }
                    }
                }

                let rest = Array(upcoming.filter { $0.status == .confirmed }.dropFirst().prefix(5))
                if !rest.isEmpty {
                    SectionLabel("Ближайшие")
                    Card(padding: 12) {
                        VStack(spacing: 0) {
                            ForEach(Array(rest.enumerated()), id: \.element.id) { i, s in
                                if i > 0 { RowDivider(inset: 52) }
                                let name = snapshot.client(s.clientId)?.name ?? "Клиент"
                                ListRow(name, subtitle: Fmt.session(s), showsChevron: false) {
                                    AvatarView(initials: Fmt.initials(name), size: 40)
                                }
                            }
                        }
                    }
                }
            }
            .padding(.horizontal, 20)
            .padding(.bottom, 24)
        }
        .refreshable { await onRefresh() }
        .screenBackground()
        .hiddenNavigationBar()
    }
}

struct NextSessionCard: View {
    @Environment(\.palette) private var p
    let session: SessionInfo
    let name: String
    var showsClient: Bool = true

    var body: some View {
        Card(padding: 18) {
            VStack(alignment: .leading, spacing: 10) {
                HStack {
                    Text("Следующая сессия")
                        .font(.subheadline)
                        .foregroundStyle(p.secondary)
                    Spacer()
                    if session.status == .pending {
                        Tag("ждёт ответа", color: p.warning)
                    }
                }
                if showsClient {
                    HStack(spacing: 14) {
                        AvatarView(initials: Fmt.initials(name), size: 52)
                        details(title: name, subtitle: Fmt.session(session))
                    }
                } else {
                    details(title: Fmt.session(session), subtitle: nil)
                }
            }
        }
    }

    private func details(title: String, subtitle: String?) -> some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(title)
                .font(.cardTitle)
            if let subtitle {
                Text(subtitle)
                    .font(.subheadline)
                    .foregroundStyle(p.secondary)
            }
            Text(session.online ? "Онлайн" : "Очно")
                .font(.footnote)
                .foregroundStyle(p.secondary)
        }
    }
}
