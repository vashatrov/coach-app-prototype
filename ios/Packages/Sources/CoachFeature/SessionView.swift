import SwiftUI
import Core
import DesignSystem
import SharedViews

/// Метки сессии: статус и оплата.
struct SessionTag: Identifiable, Hashable {
    enum Tone { case plain, good, warning, bad, accent }
    let id: String
    let tone: Tone
    init(_ text: String, _ tone: Tone = .plain) {
        id = text
        self.tone = tone
    }
    func color(_ p: Palette) -> Color? {
        switch tone {
        case .plain: return nil
        case .good: return p.success
        case .warning: return p.warning
        case .bad: return p.danger
        case .accent: return p.accent
        }
    }

    @MainActor static func list(for s: Session, _ cabinet: Cabinet, payment: Bool = true) -> [SessionTag] {
        let now = cabinet.now
        var out: [SessionTag] = []
        if s.noShow { out.append(.init("Неявка", .bad)) } else {
            switch s.status {
            case .cancelled: out.append(s.late ? .init("Поздняя отмена", .bad) : .init("Отменена"))
            case .declined: out.append(.init(s.declinedBy == "client" ? "Отклонил клиент" : s.was == "confirmed" ? "Вы отменили" : "Отклонена"))
            case .pending where s.end <= now: out.append(.init("Не подтверждена"))
            case .pending: out.append(.init(s.waitsClient ? "Ждёт клиента" : s.movedFrom != nil ? "Перенос" : "Ждёт подтверждения", .warning))
            case .confirmed where s.date <= now && s.end > now: out.append(.init("Идёт", .accent))
            case .confirmed where s.visit != nil && s.date > now: out.append(.init("Придёт", .good))
            case .confirmed: break
            }
        }
        if payment, s.isPast(now), let c = cabinet.snapshot.client(s.clientId) {
            if let used = cabinet.rules.packageUse(of: c).bySession[s.id] {
                out.append(.init("Пакет \(used.index)/\(used.package.count)"))
            } else if s.payment == .unpaid {
                out.append(.init("Не оплачена", .warning))
            }
        }
        return out
    }
}

/// Экран сессии коуча: сверху заметки, всё редкое в «…».
struct SessionView: View {
    @Environment(Cabinet.self) private var cabinet
    let sessionId: String
    var body: some View {
        if let s = cabinet.snapshot.session(sessionId), let c = cabinet.snapshot.client(s.clientId) {
            SessionContent(session: s, client: c)
        } else {
            Screen { Card { EmptyState(icon: "calendar", title: "Сессия удалена") } }
        }
    }
}

private struct SessionContent: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    @Environment(\.dismiss) private var dismiss
    let session: Session
    let client: Client

    private enum Dialog { case cancel, delete, revoke }
    @State private var dialog: Dialog?
    @State private var timing = false
    @State private var preparation = ""
    @State private var own = ""
    @State private var shared = ""

    private var isAhead: Bool { session.isActive && session.date > cabinet.now }
    private var isOver: Bool { session.isPast(cabinet.now) }
    /// Сессия на сейчас: сервер и веб-версия могли поменять её, пока экран открыт.
    private var current: Session { cabinet.snapshot.session(session.id) ?? session }

    var body: some View {
        let note = cabinet.snapshot.note(.coachShared, session: session.id)
        Screen {
            header
            if cabinet.rules.requests().contains(where: { $0.id == session.id }) {
                Card(padding: 14) { DecisionRow(item: .request(session), client: client) }
            } else {
                fromClient
            }
            if isAhead { prepare }

            SectionHeader("Для себя")
            AutoSaveField("О чём говорили, что важно запомнить", text: $own,
                          saved: cabinet.snapshot.note(.coachSession, session: session.id)?.text ?? "") { text in
                cabinet.perform(Action.saveNote(text, to: current, shared: false, in: cabinet.snapshot))
            }
            Hint("Видите только вы")

            SectionHeader("Для клиента")
            AutoSaveField("Итоги, выводы, ссылки", text: $shared, saved: note?.text ?? "") { text in
                cabinet.perform(Action.saveNote(text, to: current, shared: true, in: cabinet.snapshot))
            }
            share(note)

            clientNotes
            tasks
        }
        .scrollDismissesKeyboard(.interactively)
        .navigationTitle("Сессия")
        .inlineNavigationTitle()
        .toolbar { ToolbarItem(placement: .primaryAction) { menu(note) } }
        .sheet(isPresented: $timing) { SessionTimeSheet(session: current, fixing: !isAhead) }
        .confirmationDialog(dialogTitle, isPresented: Binding(get: { dialog != nil }, set: { if !$0 { dialog = nil } }),
                            titleVisibility: .visible, presenting: dialog) { d in
            switch d {
            case .cancel:
                Button("Отменить сессию", role: .destructive) { cabinet.perform(Action.cancelByCoach(current), notice: "Сессия отменена") }
                Button("Не отменять", role: .cancel) {}
            case .delete:
                Button("Удалить", role: .destructive) {
                    cabinet.perform(Action.delete(current, in: cabinet.snapshot), notice: "Сессия удалена")
                    dismiss()
                }
                Button("Не удалять", role: .cancel) {}
            case .revoke:
                Button("Отозвать", role: .destructive) {
                    if let note { cabinet.perform(Action.revoke(note), notice: "Заметка отозвана") }
                }
                Button("Не отзывать", role: .cancel) {}
            }
        } message: { d in
            switch d {
            case .cancel: Text("\(client.name), \(Fmt.dated(session)). Клиент увидит, что вы не сможете в это время, и выберет другое.")
            case .delete: Text("\(client.name), \(Fmt.dated(session)). Заметки к ней тоже удалятся.")
            case .revoke: Text("Клиент больше не увидит эту заметку. Если её уже прочитали, этого не отменить. Текст останется у вас.")
            }
        }
        .onAppear { cabinet.markRead { $0.targetId == session.id } }
    }

    private var dialogTitle: String {
        switch dialog {
        case .cancel: return "Отменить сессию?"
        case .delete: return "Удалить сессию?"
        case .revoke: return "Отозвать заметку?"
        case nil: return ""
        }
    }

    // MARK: верх

    private var header: some View {
        let tags = SessionTag.list(for: session, cabinet, payment: false)
        return Card(padding: 18) {
            VStack(alignment: .leading, spacing: 12) {
                NavigationLink(value: CoachRoute.client(client.id)) {
                    HStack(spacing: 12) {
                        AvatarView(initials: Fmt.initials(client.name), size: 44)
                        Text(client.name).font(.body.weight(.semibold)).lineLimit(1)
                        Spacer(minLength: 0)
                        Image(systemName: "chevron.right").font(.footnote.weight(.semibold)).foregroundStyle(p.tertiary)
                    }
                    .contentShape(Rectangle())
                }
                .buttonStyle(.plain)
                VStack(alignment: .leading, spacing: 4) {
                    Text(Fmt.session(session, now: cabinet.now)).font(.cardTitle)
                    Text("\(Fmt.duration(session.duration)) · \(session.place.lowercased())" + (isOver ? " · \(paymentText)" : ""))
                        .font(.subheadline).foregroundStyle(p.secondary)
                }
                if !tags.isEmpty { HStack(spacing: 6) { ForEach(tags) { Tag($0.id, color: $0.color(p)) } } }
                if let from = session.editedFrom {
                    Text("Время исправлено, было \(Fmt.stamp(from))").font(.footnote).foregroundStyle(p.secondary)
                }
                if isAhead && session.status == .confirmed && session.visit == nil {
                    Text(cabinet.rules.needsVisit(session) ? "Клиент пока не подтвердил визит"
                         : "Примерно за 30 часов до начала клиент получит напоминание подтвердить визит")
                        .font(.footnote).foregroundStyle(p.secondary)
                }
            }
        }
        .padding(.top, 8)
    }

    private var use: (package: SessionPackage, index: Int)? { cabinet.rules.packageUse(of: client).bySession[session.id] }

    private var paymentText: String {
        if let use { return "\(use.index)-я из \(use.package.count) в пакете" }
        switch session.payment {
        case .paid: return "оплачена"
        case .unpaid: return "не оплачена"
        case .free: return "бесплатно"
        case nil: return "оплата не отмечена"
        }
    }

    /// Что клиент написал при записи, переносе или отмене.
    @ViewBuilder private var fromClient: some View {
        if !session.comment.isEmpty || !session.reason.isEmpty {
            Card(padding: 14) {
                VStack(alignment: .leading, spacing: 8) {
                    if !session.comment.isEmpty { quote("Комментарий клиента", session.comment) }
                    if !session.reason.isEmpty { quote(session.status == .cancelled ? "Причина отмены" : "Причина переноса", session.reason) }
                }
            }
        }
    }
    private func quote(_ title: String, _ text: String) -> some View {
        VStack(alignment: .leading, spacing: 2) {
            Text(title).font(.footnote).foregroundStyle(p.client)
            Text(text).textSelection(.enabled)
        }
    }

    // MARK: заметки

    @ViewBuilder private var prepare: some View {
        SectionHeader("Что подготовить к сессии")
        AutoSaveField("Например, выписать три варианта решения", text: $preparation, saved: session.preparation,
                      limit: Rules.textLimit, lines: 2) { text in
            cabinet.perform(Action.setPreparation(current, text))
        }
        Hint("Клиент увидит это у себя на главной")
    }

    @ViewBuilder private func share(_ note: Note?) -> some View {
        let empty = shared.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty
        let edited = note?.isShared == true && shared != note?.sharedText
        if let at = note?.sentAt {
            HStack(spacing: 6) {
                Hint(edited ? "Есть правки, клиент видит прежний текст" : "Отправлено клиенту, \(Fmt.stamp(at))", color: edited ? p.warning : p.success)
                if let rx = note?.reactions, !rx.isEmpty { Text(rx.joined()) }
            }
        } else {
            Hint("Клиент увидит заметку, только когда вы её отправите")
        }
        if note?.isShared != true || edited {
            Button(edited ? "Отправить изменения" : "Отправить клиенту") {
                cabinet.perform(Action.share(shared, to: current, in: cabinet.snapshot),
                                notice: edited ? "Изменения отправлены" : "Заметка отправлена клиенту")
            }
            .buttonStyle(.secondary)
            .disabled(empty)
            .opacity(empty ? 0.5 : 1)
        }
    }

    @ViewBuilder private var clientNotes: some View {
        let notes = cabinet.rules.noteEntries(of: client.id).filter { n in
            n.fromClient && cabinet.snapshot.notes.first { $0.id == n.id }?.sessionId == session.id
        }
        if !notes.isEmpty {
            SectionHeader("От клиента")
            RowsCard(notes) { n in
                VStack(alignment: .leading, spacing: 4) {
                    if !n.title.isEmpty { Text(n.title).fontWeight(.semibold) }
                    Text(n.text).textSelection(.enabled)
                    if let at = n.at { Text("Отправлено \(Fmt.stamp(at))").font(.footnote).foregroundStyle(p.secondary) }
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(.vertical, 10)
            }
        }
    }

    @ViewBuilder private var tasks: some View {
        let list = cabinet.snapshot.tasks(of: client.id).filter { $0.sessionId == session.id }
        if !list.isEmpty {
            SectionHeader("Задания после сессии · \(list.filter(\.done).count) из \(list.count)")
            RowsCard(list, inset: 36) { TaskRow($0) }
        }
    }

    // MARK: «…»

    private func menu(_ note: Note?) -> some View {
        Menu {
            if isAhead {
                Button("Перенести", systemImage: "calendar") { timing = true }
                Button(session.online ? "Сделать очной" : "Сделать онлайн", systemImage: session.online ? "person.2" : "video") {
                    cabinet.perform(Action.setOnline(session, !session.online), notice: session.online ? "Теперь очно" : "Теперь онлайн")
                }
            }
            if isOver {
                if use != nil || session.outsidePackage {
                    Button(session.outsidePackage ? "Списать с пакета" : "Не списывать с пакета", systemImage: "square.stack") {
                        cabinet.perform(Action.setOutsidePackage(session, !session.outsidePackage),
                                        notice: session.outsidePackage ? "Сессия списывается с пакета" : "Сессия не списывается с пакета")
                    }
                }
                if use == nil {
                    Picker(selection: Binding(get: { session.payment }, set: { pay($0) })) {
                        Text("Оплачена").tag(Payment?.some(.paid))
                        Text("Не оплачена").tag(Payment?.some(.unpaid))
                        Text("Бесплатно").tag(Payment?.some(.free))
                        Text("Не отмечена").tag(Payment?.none)
                    } label: { Label("Оплата", systemImage: "rublesign.circle") }
                    .pickerStyle(.menu)
                }
                Button(session.noShow ? "Снять отметку о неявке" : "Клиент не пришёл", systemImage: "person.slash") {
                    cabinet.perform(Action.setNoShow(session, !session.noShow), notice: session.noShow ? "Отметка о неявке снята" : "Отмечена неявка")
                }
                Button("Исправить время", systemImage: "clock.arrow.circlepath") { timing = true }
            }
            if note?.isShared == true {
                Button("Отозвать заметку", systemImage: "arrow.uturn.backward") { dialog = .revoke }
            }
            if isAhead && !(session.status == .pending && !session.waitsClient) {
                Button("Отменить сессию", systemImage: "xmark.circle", role: .destructive) { dialog = .cancel }
            }
            if session.createdBy == .coach {
                Button("Удалить сессию", systemImage: "trash", role: .destructive) { dialog = .delete }
            }
        } label: {
            Image(systemName: "ellipsis").frame(width: 36, height: 36)
        }
        .accessibilityLabel("Ещё")
    }

    private func pay(_ payment: Payment?) {
        cabinet.perform(Action.setPayment(session, payment), notice: payment == nil ? "Отметка об оплате снята" : "Отмечено: \(title(payment))",
                        undo: session.change)
    }
    private func title(_ p: Payment?) -> String {
        switch p {
        case .paid: return "оплачена"
        case .unpaid: return "не оплачена"
        default: return "бесплатно"
        }
    }
}
