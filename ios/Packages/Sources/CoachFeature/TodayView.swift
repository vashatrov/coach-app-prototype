import SwiftUI
import Core
import DesignSystem
import SharedViews
import TasksFeature
import NotesFeature

/// «Сегодня»: следующая сессия, «Нужно решить», «Что нового», ближайшие сессии.
struct TodayView: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    let onProfile: () -> Void
    @State private var adding = false

    var body: some View {
        let rules = cabinet.rules
        let upcoming = rules.upcoming()
        let decisions = rules.decisions()
        Screen {
            ScreenHeader("Сегодня", subtitle: Fmt.longDay(Date())) {
                ProfileButton(initials: Fmt.initials(cabinet.myName), action: onProfile)
            }

            if let next = upcoming.first, let c = cabinet.snapshot.client(next.clientId) {
                NavigationLink(value: CoachRoute.session(next.id)) { NextSessionCard(session: next, name: c.name) }
                    .buttonStyle(.plain)
            } else if cabinet.snapshot.isLoaded && cabinet.snapshot.clients.isEmpty {
                Card {
                    VStack(spacing: 0) {
                        EmptyState(icon: "person.2", title: "Клиентов пока нет", text: "Добавьте первого и отправьте ему приглашение")
                        Button("Добавить клиента") { adding = true }.buttonStyle(.primary)
                    }
                }
            }

            SectionHeader("Нужно решить")
            if decisions.isEmpty {
                Card { Text("Всё решено").foregroundStyle(p.secondary) }
            }
            ForEach(decisions) { group in
                Card(padding: 14) {
                    VStack(alignment: .leading, spacing: 0) {
                        NavigationLink(value: CoachRoute.client(group.client.id)) {
                            ListRow(group.client.name) { AvatarView(initials: Fmt.initials(group.client.name), size: 32) }
                        }
                        .buttonStyle(.plain)
                        ForEach(group.items) { item in
                            RowDivider()
                            DecisionRow(item: item, client: group.client)
                        }
                    }
                }
            }

            let events = Array(cabinet.feed.events.prefix(3))
            if !events.isEmpty {
                SectionHeader("Что нового") { NavigationLink("Все", value: CoachRoute.feed) }
                EventsCard(events: events, isNew: { !$0.isRead })
            }

            let rest = Array(upcoming.dropFirst().prefix(3))
            if !rest.isEmpty {
                SectionHeader("Ближайшие сессии") { NavigationLink("Все", value: CoachRoute.sessions(clientId: nil, past: false)) }
                SessionsCard(sessions: rest)
            }
        }
        .hiddenNavigationBar()
        .sheet(isPresented: $adding) { AddClientSheet() }
    }
}

/// Карточка «Следующая сессия».
struct NextSessionCard: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    let session: Session
    let name: String

    var body: some View {
        Card(padding: 18) {
            VStack(alignment: .leading, spacing: 12) {
                Text("Следующая сессия").font(.subheadline).foregroundStyle(p.secondary)
                HStack(spacing: 14) {
                    AvatarView(initials: Fmt.initials(name), size: 52)
                    VStack(alignment: .leading, spacing: 4) {
                        Text(Fmt.when(session.date, now: cabinet.now)).font(.cardTitle)
                        Text("\(name) · \(Fmt.duration(session.duration)) · \(session.place.lowercased())")
                            .font(.subheadline)
                            .foregroundStyle(p.secondary)
                    }
                }
                if session.visit != nil {
                    Label("Подтвердил(а), что придёт", systemImage: "checkmark").font(.subheadline).foregroundStyle(p.success)
                }
            }
        }
    }
}

/// Список сессий с именами клиентов.
struct SessionsCard: View {
    @Environment(Cabinet.self) private var cabinet
    let sessions: [Session]

    var body: some View {
        RowsCard(sessions, inset: 48) { s in
            let name = cabinet.snapshot.client(s.clientId)?.name ?? "Клиент"
            NavigationLink(value: CoachRoute.session(s.id)) {
                ListRow(name, subtitle: Fmt.when(s.date, now: cabinet.now) + " · " + (s.visit != nil ? "придёт" : s.place.lowercased())) {
                    AvatarView(initials: Fmt.initials(name), size: 36)
                }
            }
            .buttonStyle(.plain)
        }
    }
}

struct EventsCard: View {
    @Environment(Cabinet.self) private var cabinet
    let events: [FeedEvent]
    let isNew: (FeedEvent) -> Bool

    var body: some View {
        RowsCard(events, inset: 48) { e in
            link(e) { EventRow(e, name: cabinet.snapshot.client(e.clientId)?.name ?? "Клиент", isNew: isNew(e)) }
                .buttonStyle(.plain)
        }
    }

    /// Событие открывает то, о чём оно; если этого уже нет, карточку клиента.
    @ViewBuilder private func link<C: View>(_ e: FeedEvent, @ViewBuilder _ label: () -> C) -> some View {
        if e.kind == .task, cabinet.snapshot.task(e.targetId) != nil {
            NavigationLink(value: WorkRoute.task(e.targetId), label: label)
        } else if e.kind == .goal, cabinet.snapshot.goal(e.targetId) != nil {
            NavigationLink(value: WorkRoute.goal(e.targetId), label: label)
        } else if e.kind == .session || e.kind == .clientNote, cabinet.snapshot.session(e.targetId) != nil {
            NavigationLink(value: CoachRoute.session(e.targetId), label: label)
        } else if e.kind == .intake {
            NavigationLink(value: CoachRoute.about(e.clientId), label: label)
        } else if e.kind == .review, cabinet.snapshot.review(of: e.clientId) != nil {
            NavigationLink(value: NoteRoute.clientReview(e.clientId), label: label)
        } else if e.kind == .diary {
            if let day = cabinet.rules.diary(of: e.clientId).first(where: { $0.id == e.targetId })?.day {
                NavigationLink(value: NoteRoute.day(clientId: e.clientId, day), label: label)
            } else {
                NavigationLink(value: NoteRoute.diary(clientId: e.clientId), label: label)
            }
        } else {
            NavigationLink(value: CoachRoute.client(e.clientId), label: label)
        }
    }
}

/// Лента событий за 30 дней. Открыли экран, значит прочитали.
struct FeedView: View {
    @Environment(Cabinet.self) private var cabinet
    @State private var fresh: Set<String> = []

    var body: some View {
        let events = cabinet.feed.events
        let new = events.filter { fresh.contains($0.id) || !$0.isRead }
        let old = events.filter { !fresh.contains($0.id) && $0.isRead }
        Screen {
            if events.isEmpty {
                Card { EmptyState(icon: "bell", title: "Пока ничего нового", text: "Здесь появятся запросы на запись, новые задания и заметки, дневник и отзывы клиентов") }
            }
            if !new.isEmpty {
                SectionHeader("Новое")
                EventsCard(events: new, isNew: { _ in true })
            }
            if !old.isEmpty {
                SectionHeader(new.isEmpty ? "Последние события" : "Раньше")
                EventsCard(events: old, isNew: { _ in false })
            }
        }
        .navigationTitle("Что нового")
        .inlineNavigationTitle()
        .onAppear(perform: read)
        .onChange(of: cabinet.feed.events.count) { read() }
    }

    private func read() {
        fresh.formUnion(cabinet.feed.unread.map(\.id))
        cabinet.markRead()
    }
}

/// Все будущие или прошедшие сессии, по месяцам.
struct SessionsView: View {
    @Environment(Cabinet.self) private var cabinet
    let clientId: String?
    @State var past: Bool

    private struct Month: Identifiable {
        let id: String
        var sessions: [Session]
    }

    private var months: [Month] {
        var out: [Month] = []
        let all = cabinet.snapshot.sessions.filter { s in
            (clientId == nil || s.clientId == clientId) && (past ? s.isPast(cabinet.now) : s.isActive && s.end > cabinet.now)
        }
        for s in past ? all.reversed() : all {
            let title = s.date.formatted(.dateTime.month(.wide).year().locale(Locale(identifier: "ru_RU")))
            if out.last?.id == title { out[out.count - 1].sessions.append(s) } else { out.append(Month(id: title, sessions: [s])) }
        }
        return out
    }

    var body: some View {
        Screen {
            Picker("", selection: $past) {
                Text("Будущие").tag(false)
                Text("Прошедшие").tag(true)
            }
            .pickerStyle(.segmented)
            .padding(.top, 8)
            if months.isEmpty {
                Card { EmptyState(icon: "calendar", title: past ? "Проведённых сессий нет" : "Будущих сессий нет") }
            }
            ForEach(months) { m in
                SectionHeader("\(m.id) · \(m.sessions.count)")
                if clientId == nil {
                    SessionsCard(sessions: m.sessions)
                } else {
                    RowsCard(m.sessions) { ClientSessionRow(session: $0) }
                }
            }
        }
        .navigationTitle(clientId.flatMap { cabinet.snapshot.client($0)?.name } ?? "Все сессии")
        .inlineNavigationTitle()
    }
}
