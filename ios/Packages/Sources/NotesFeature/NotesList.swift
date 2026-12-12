import SwiftUI
import Core
import DesignSystem
import SharedViews

/// «+» в заголовке: новая свободная заметка.
public struct NewNoteButton: View {
    @Environment(\.palette) private var p
    let clientId: String?
    public init(clientId: String? = nil) { self.clientId = clientId }
    public var body: some View {
        NavigationLink(value: NoteRoute.newNote(clientId: clientId)) {
            Image(systemName: "plus").font(.title3).foregroundStyle(p.accent).frame(width: 40, height: 40)
        }
        .accessibilityLabel("Новая заметка")
    }
}

/// Все заметки: поиск, фильтр, у коуча по клиентам.
public struct NotesList: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    @State private var query = ""
    @State private var filter: Rules.NoteFilter = .all
    public init() {}

    public var body: some View {
        let rules = cabinet.rules, role = cabinet.account.role
        let list = rules.noteEntries(filter, query: query)
        HStack(spacing: 8) {
            Image(systemName: "magnifyingglass").foregroundStyle(p.tertiary)
            TextField("Поиск по заметкам", text: $query).autocorrectionDisabled()
            if !query.isEmpty {
                Button { query = "" } label: { Image(systemName: "xmark.circle.fill").foregroundStyle(p.tertiary) }
                    .buttonStyle(.plain).accessibilityLabel("Очистить поиск")
            }
        }
        .fieldStyle()
        Picker("Какие заметки", selection: $filter) {
            ForEach(Rules.NoteFilter.allCases) { Text($0.title(for: role)).tag($0) }
        }
        .pickerStyle(.segmented)

        if list.isEmpty {
            Card { empty(role) }
        } else if role == .coach {
            ForEach(rules.grouped(list)) { g in
                SectionHeader(g.title)
                RowsCard(g.entries, inset: 15) { NoteRow($0) }
            }
        } else {
            RowsCard(list, inset: 15) { NoteRow($0) }
        }
        Hint(role == .coach ? "Свободные заметки и заметки «для себя» видите только вы. «Отправлено» значит, что клиент видит заметку."
             : "Заметки «для себя» и свободные видите только вы. «Отправлено» значит, что коуч видит заметку.")
    }

    @ViewBuilder private func empty(_ role: Role) -> some View {
        if !query.trimmingCharacters(in: .whitespaces).isEmpty {
            EmptyState(icon: "magnifyingglass", title: "Ничего не нашлось", text: "Попробуйте другое слово")
        } else if filter == .other {
            EmptyState(icon: "note.text", title: "Здесь пока пусто",
                       text: role == .coach ? "Когда клиент поделится заметкой, она появится здесь" : "Когда коуч поделится заметкой, она появится здесь")
        } else {
            EmptyState(icon: "note.text", title: cabinet.rules.noteEntries().isEmpty ? "Заметок пока нет" : "Здесь пока пусто",
                       text: "Заметки к сессии пишутся в её карточке. Свободную заметку" + (role == .coach ? ", например гипотезу или идею упражнения," : "") + " создайте кнопкой +")
        }
    }
}

/// Строка заметки. Полоска слева показывает, кто написал.
public struct NoteRow: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    let entry: Rules.NoteEntry
    public init(_ entry: Rules.NoteEntry) { self.entry = entry }

    public var body: some View {
        Group {
            switch entry.place {
            case .note(let id): NavigationLink(value: NoteRoute.note(id)) { row }
            case .session(let id): NavigationLink(value: PlaceRoute.session(id)) { row }
            case .about(let id): NavigationLink(value: PlaceRoute.about(id)) { row }
            }
        }
        .buttonStyle(.plain)
    }

    private var row: some View {
        let me = cabinet.account.role, author: Role = entry.fromOther ? (me == .coach ? .client : .coach) : me
        let color = p.color(of: author)
        return HStack(spacing: 12) {
            Capsule().fill(color).frame(width: 3)
            VStack(alignment: .leading, spacing: 3) {
                Text(entry.headline).lineLimit(1)
                if !entry.preview.isEmpty { Text(entry.preview).font(.subheadline).foregroundStyle(p.secondary).lineLimit(1) }
                HStack(spacing: 4) {
                    Text((entry.isFree ? entry.at.map { Fmt.shortDay($0) + " · " } ?? "" : "") + entry.label)
                        .foregroundStyle(entry.fromOther ? color : p.secondary)
                    if entry.sent { Text("· отправлено").foregroundStyle(p.success) }
                }
                .font(.footnote).lineLimit(1)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            Image(systemName: "chevron.right").font(.footnote.weight(.semibold)).foregroundStyle(p.tertiary)
        }
        .padding(.vertical, 10)
        .contentShape(Rectangle())
    }
}
