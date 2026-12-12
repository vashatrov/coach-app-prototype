import SwiftUI
import Core
import DesignSystem
import SharedViews
import NotesFeature

/// «Клиенты»: поиск, активные и архив.
struct ClientsView: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    let onProfile: () -> Void

    @State private var query = ""
    @State private var archive = false
    @State private var adding = false
    @State private var archiving: Client?

    private var list: [Client] {
        let base = archive ? cabinet.snapshot.archivedClients : cabinet.snapshot.activeClients
        let q = query.trimmingCharacters(in: .whitespaces)
        return q.isEmpty ? base : base.filter { $0.name.localizedCaseInsensitiveContains(q) }
    }

    var body: some View {
        let count = cabinet.snapshot.activeClients.count
        let list = self.list
        Screen {
            ScreenHeader("Клиенты", subtitle: "\(count) \(Fmt.plural(count, "активный", "активных", "активных"))") {
                Button { adding = true } label: {
                    Image(systemName: "plus").font(.title3).foregroundStyle(p.accent).frame(width: 40, height: 40)
                }
                .accessibilityLabel("Добавить клиента")
                ProfileButton(action: onProfile)
            }
            HStack(spacing: 8) {
                Image(systemName: "magnifyingglass").foregroundStyle(p.tertiary)
                TextField("Поиск", text: $query).autocorrectionDisabled()
            }
            .fieldStyle()

            Picker("", selection: $archive) {
                Text("Активные").tag(false)
                Text("Архив").tag(true)
            }
            .pickerStyle(.segmented)

            if list.isEmpty {
                Card { VStack(spacing: 0) {
                    EmptyState(icon: archive ? "archivebox" : "person.2",
                               title: query.isEmpty ? (archive ? "Архив пуст" : "Клиентов пока нет") : "Никого не нашли")
                    if !archive && query.isEmpty { Button("Добавить клиента") { adding = true }.buttonStyle(.primary) }
                } }
            } else {
                RowsCard(list, inset: 52) { c in
                    NavigationLink(value: CoachRoute.client(c.id)) {
                        ListRow(c.name, subtitle: subtitle(for: c)) { PersonAvatar(c, size: 40) }
                    }
                    .buttonStyle(.plain)
                    .swipeActions([archive ? SwipeAction("Вернуть", icon: "arrow.uturn.backward") {
                        cabinet.perform(Action.setArchived(c, false), notice: "\(c.firstName) снова в списке клиентов", undo: c.change)
                    } : SwipeAction("В архив", icon: "archivebox") { archiving = c }])
                }
                .confirmationDialog("Убрать клиента в архив?", isPresented: Binding(get: { archiving != nil }, set: { if !$0 { archiving = nil } }),
                                    titleVisibility: .visible, presenting: archiving) { c in
                    Button("Убрать в архив", role: .destructive) {
                        cabinet.perform(Action.setArchived(c, true), notice: "\(c.firstName) в архиве", undo: c.change)
                    }
                    Button("Отмена", role: .cancel) {}
                } message: { c in
                    Text(cabinet.archiveText(c))
                }
            }
            if !cabinet.snapshot.clients.isEmpty && query.isEmpty {
                ReviewsLink()
                Card(padding: 14) {
                    let t = cabinet.rules.totals()
                    NavigationLink(value: CoachRoute.stats) {
                        ValueRow("Статистика", subtitle: "\(t.sessions) \(Fmt.plural(t.sessions, "сессия", "сессии", "сессий")) · \(Fmt.hours(t.minutes)) ч · задания \(t.givenDone) из \(t.given)",
                                 showsChevron: true)
                    }
                    .buttonStyle(.plain)
                }
            }
        }
        .scrollDismissesKeyboard(.immediately)
        .hiddenNavigationBar()
        .sheet(isPresented: $adding) { AddClientSheet() }
    }

    private func subtitle(for c: Client) -> String {
        if let d = c.archivedAt { return d == .distantPast ? "В архиве" : "В архиве с \(Fmt.shortDay(d))" }
        return cabinet.rules.next(of: c.id).map { Fmt.session($0, now: cabinet.now) } ?? "Нет записей"
    }
}
