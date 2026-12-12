import SwiftUI
import Core
import DesignSystem
import SharedViews

/// Что написала другая сторона к этой сессии. Вместо ответа ставят реакцию.
public struct OtherNotes: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    let session: Session
    public init(_ session: Session) { self.session = session }

    public var body: some View {
        let coach = cabinet.account.role == .coach
        let first = cabinet.snapshot.note(.session(shared: true, by: coach ? .client : .coach), session: session.id).flatMap { $0.isShared ? $0 : nil }
        let notes = (first.map { [$0] } ?? []) + (coach ? cabinet.rules.sharedNotes(to: session.id) : [])
        if !notes.isEmpty {
            SectionHeader(coach ? (notes.count > 1 ? "Заметки клиента" : "Заметка клиента") : "Заметка коуча")
            ForEach(notes) { n in
                AuthorCard(coach ? .client : .coach) {
                    VStack(alignment: .leading, spacing: 10) {
                        if !n.sharedTitle.isEmpty { Text(n.sharedTitle).fontWeight(.semibold) }
                        if !n.sharedText.isEmpty { LongText(n.sharedText) }
                        if let at = n.sentAt { Text("Отправлено \(Fmt.stamp(at))").font(.footnote).foregroundStyle(p.secondary) }
                        ReactionPicker(n.reactions) { cabinet.react(toNote: n.id, $0) }
                    }
                }
            }
        }
    }
}

/// Свои заметки к сессии: для другой стороны и для себя, и заметки из раздела «Заметки».
public struct OwnNotes: View {
    @Environment(Cabinet.self) private var cabinet
    let session: Session
    @State private var shared = ""
    @State private var own = ""
    public init(_ session: Session) { self.session = session }

    public var body: some View {
        let role = cabinet.account.role, coach = role == .coach, id = session.id
        let note = cabinet.snapshot.note(.session(shared: true, by: role), session: id)
        let ended = session.isPast(cabinet.now)

        SectionHeader(coach ? "Для клиента" : "Для коуча")
        AutoSaveField(coach ? "Итоги встречи, план, ссылки" : ended ? "Что забираю с собой после встречи" : "О чём хочу поговорить",
                      text: $shared, saved: note?.text ?? "", limit: Rules.sharedNoteLimit) { cabinet.saveNote($0, to: id, shared: true) }
        ShareBlock(note, isEdited: note?.isShared == true && shared != note?.sharedText,
                   isEmpty: shared.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty) { cabinet.shareNote(shared, to: id) }

        SectionHeader("Для себя")
        AutoSaveField(coach ? "О чём говорили, что важно запомнить" : "Мысли, выводы, что запомнить", text: $own,
                      saved: cabinet.snapshot.note(.session(shared: false, by: role), session: id)?.text ?? "") {
            cabinet.saveNote($0, to: id, shared: false)
        }
        Hint("Видите только вы")

        let linked = cabinet.rules.linkedNotes(to: id)
        if !linked.isEmpty {
            SectionHeader("Ещё заметки к этой сессии")
            RowsCard(linked, inset: 15) { NoteRow($0) }
        }
    }
}
