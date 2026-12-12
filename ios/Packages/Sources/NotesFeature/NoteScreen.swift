import SwiftUI
import Core
import DesignSystem
import SharedViews

/// Свободная заметка: заголовок, текст, к какой сессии относится; у клиента ещё «Поделиться с коучем».
struct NoteScreen: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    @Environment(\.dismiss) private var dismiss
    let id: String?
    let clientId: String?
    /// Новая заметка живёт здесь, пока в ней нет ни слова.
    @State private var local: Note?
    @State private var closed = Closed()
    @State private var title = ""
    @State private var text = ""
    @State private var deleting = false

    private final class Closed { var value = false }

    init(id: String) {
        self.id = id
        clientId = nil
    }
    init(clientId: String?) {
        id = nil
        self.clientId = clientId
    }

    private var isCoach: Bool { cabinet.account.role == .coach }
    private var note: Note? {
        let key = id ?? local?.id
        return cabinet.snapshot.notes.first { $0.id == key } ?? local
    }

    var body: some View {
        Screen {
            if let n = note { content(n) } else if id != nil {
                Card { EmptyState(icon: "note.text", title: "Заметка не найдена", text: "Возможно, её удалили на другом устройстве") }
            }
        }
        .scrollDismissesKeyboard(.interactively)
        .navigationTitle(note?.sessionId == nil ? "Заметка" : "Заметка к сессии")
        .inlineNavigationTitle()
        .toolbar { ToolbarItem(placement: .primaryAction) { menu } }
        .onAppear {
            closed.value = false
            if id == nil, local == nil {
                local = .free(by: cabinet.account.role, clientId: isCoach ? clientId : cabinet.me?.id)
            }
        }
        .onDisappear(perform: dropEmpty)
    }

    @ViewBuilder private func content(_ n: Note) -> some View {
        AutoSaveField("Заголовок", text: $title, saved: n.title, limit: Rules.noteTitleLimit, lines: 1, stripe: false) { v in edit { $0.title = v } }
            .font(.cardTitle)
            .padding(.top, 8)
        AutoSaveField(isCoach ? "Гипотезы, идеи упражнений, наблюдения" : "Мысли между встречами", text: $text, saved: n.text,
                      limit: isCoach ? Rules.noteLimit : Rules.sharedNoteLimit, lines: 6) { v in edit { $0.text = v } }
        binding(n)
        if !isCoach, let s = cabinet.snapshot.session(n.sessionId) {
            SectionHeader("Поделиться с коучем")
            ShareBlock(n.isShared ? n : nil, isEdited: n.isShared && (title != n.sharedTitle || text != n.sharedText),
                       isEmpty: (title + text).trimmingCharacters(in: .whitespacesAndNewlines).isEmpty) {
                var now = note ?? n
                now.title = title
                now.text = text
                cabinet.shareFree(now)
            }
            Hint("Коуч \(n.isShared ? "видит" : "увидит") заметку в карточке сессии \(Fmt.shortDay(s.date))")
        } else {
            Hint(isCoach ? "Видите только вы, клиенту такие заметки не отправляются"
                 : "Видите только вы. Чтобы поделиться с коучем, привяжите заметку к сессии.")
        }
    }

    @ViewBuilder private func binding(_ n: Note) -> some View {
        let owner = isCoach ? n.clientId.flatMap { cabinet.snapshot.client($0) } : cabinet.me
        let session = cabinet.snapshot.session(n.sessionId)
        Card(padding: 14) {
            VStack(spacing: 0) {
                if isCoach {
                    FieldRow("Клиент") {
                        Picker("Клиент", selection: Binding(get: { owner?.id ?? "" }, set: { v in
                            edit {
                                $0.clientId = v.isEmpty ? nil : v
                                $0.bind(to: nil)
                            }
                        })) {
                            Text("Без клиента").tag("")
                            ForEach(cabinet.snapshot.clients) { Text($0.name).tag($0.id) }
                        }
                        .labelsHidden()
                    }
                }
                if let owner {
                    if isCoach { RowDivider() }
                    let sessions = cabinet.rules.noteSessions(of: owner.id)
                    FieldRow("Сессия") {
                        Picker("Сессия", selection: Binding(get: { session?.id ?? "" }, set: { v in edit { $0.bind(to: v.isEmpty ? nil : v) } })) {
                            Text("Без сессии").tag("")
                            if let session, !sessions.contains(where: { $0.id == session.id }) { Text(Fmt.stamp(session.date)).tag(session.id) }
                            ForEach(sessions) { Text(Fmt.stamp($0.date)).tag($0.id) }
                        }
                        .labelsHidden()
                    }
                }
                if let session {
                    RowDivider()
                    NavigationLink(value: PlaceRoute.session(session.id)) { ValueRow("Открыть сессию", showsChevron: true) }
                        .buttonStyle(.plain)
                }
            }
            .tint(p.accent)
        }
    }

    private var menu: some View {
        Menu {
            Button("Удалить заметку", systemImage: "trash", role: .destructive) { deleting = true }
        } label: { Image(systemName: "ellipsis").frame(width: 36, height: 36) }
        .accessibilityLabel("Ещё")
        .confirmationDialog("Удалить заметку?", isPresented: $deleting, titleVisibility: .visible) {
            Button("Удалить", role: .destructive) {
                guard let n = note else { return }
                local = n
                closed.value = true
                cabinet.deleteNote(n.id)
                dismiss()
            }
            Button("Не удалять", role: .cancel) {}
        } message: {
            Text("Восстановить её не получится." + (!isCoach && note?.isShared == true ? " Коуч тоже перестанет её видеть." : ""))
        }
    }

    private func edit(_ change: (inout Note) -> Void) {
        guard !closed.value, var n = note else { return }
        change(&n)
        local = n
        cabinet.saveFree(n)
    }

    /// Стёрли весь текст и ушли: пустая заметка не нужна.
    private func dropEmpty() {
        guard !closed.value, let n = note, (title + text).trimmingCharacters(in: .whitespacesAndNewlines).isEmpty else { return }
        closed.value = true
        cabinet.deleteNote(n.id, notice: nil)
    }
}
