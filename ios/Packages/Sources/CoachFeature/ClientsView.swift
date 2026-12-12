import SwiftUI
import Core
import DesignSystem
import SharedViews

/// «Клиенты»: поиск, активные и архив.
struct ClientsView: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    let onProfile: () -> Void

    @State private var query = ""
    @State private var archive = false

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
                ProfileButton(initials: Fmt.initials(cabinet.myName), action: onProfile)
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
                Card {
                    EmptyState(icon: archive ? "archivebox" : "person.2",
                               title: query.isEmpty ? (archive ? "Архив пуст" : "Клиентов пока нет") : "Никого не нашли")
                }
            } else {
                RowsCard(list, inset: 52) { c in
                    NavigationLink(value: CoachRoute.client(c.id)) {
                        ListRow(c.name, subtitle: subtitle(for: c)) { AvatarView(initials: Fmt.initials(c.name), size: 40) }
                    }
                    .buttonStyle(.plain)
                }
            }
        }
        .scrollDismissesKeyboard(.immediately)
        .hiddenNavigationBar()
    }

    private func subtitle(for c: Client) -> String {
        if let d = c.archivedAt { return d == .distantPast ? "В архиве" : "В архиве с \(Fmt.shortDay(d))" }
        return cabinet.rules.next(of: c.id).map { Fmt.session($0, now: cabinet.now) } ?? "Нет записей"
    }
}
