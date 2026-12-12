import SwiftUI
import Core
import DesignSystem
import SharedViews
import TasksFeature
import NotesFeature

/// «Обзор»: задания, цели в работе, что пришло от клиента.
struct OverviewSection: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    let client: Client
    let onGoals: () -> Void

    var body: some View {
        let rules = cabinet.rules
        CurrentTasks(clientId: client.id)

        let goals = rules.goals(of: client.id).filter { $0.status != .done }
        SectionHeader("Большие цели") { Button("Все цели", action: onGoals) }
        if goals.isEmpty {
            Card { Text("Активных целей нет").foregroundStyle(p.secondary) }
        } else {
            RowsCard(goals, inset: 36) { GoalRow($0) }
        }

        SectionHeader("От клиента")
        Card(padding: 14) {
            VStack(alignment: .leading, spacing: 0) {
                let diary = rules.diary(of: client.id)
                if let last = diary.first {
                    NavigationLink(value: NoteRoute.diary(clientId: client.id)) {
                        ValueRow("Дневник", subtitle: "\(diary.count) \(Fmt.plural(diary.count, "запись", "записи", "записей")), последняя \(rules.diaryDay(last.day).lowercased())",
                                 value: last.mood.map { Rules.moods[$0 - 1] } ?? "", showsChevron: true)
                    }
                    .buttonStyle(.plain)
                } else {
                    ValueRow("Дневник", subtitle: "Клиент пока не делился записями")
                }
                RowDivider()
                ClientReviewRow(client)
                RowDivider()
                NavigationLink(value: CoachRoute.about(client.id)) {
                    ValueRow("Анкета и данные", subtitle: "Ответы, заметки о клиенте, статистика", showsChevron: true)
                }
                .buttonStyle(.plain)
            }
        }
    }
}

/// «Сессии»: будущие, прошедшие, частота и оплата.
struct SessionsSection: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    let client: Client
    let onFrequency: () -> Void
    @State private var addingPackage = false
    @State private var managed: SessionPackage?

    var body: some View {
        let all = cabinet.snapshot.sessions(of: client.id)
        let ahead = all.filter { $0.isActive && $0.date > cabinet.now }
        let before = Array(all.filter { $0.date <= cabinet.now }.reversed())
        SectionHeader("Запланированные")
        list(ahead, empty: "Будущих сессий нет")
        SectionHeader("Прошедшие" + (before.isEmpty ? "" : " · \(before.count)")) {
            if before.count > 5 { NavigationLink("Все", value: CoachRoute.sessions(clientId: client.id, past: true)) }
        }
        list(Array(before.prefix(5)), empty: "Пока ни одной")
        Card(padding: 14) {
            Button(action: onFrequency) { ValueRow("Частота встреч", value: Frequency.title(client.every), showsChevron: true) }
                .buttonStyle(.plain)
        }
        payment
    }

    @ViewBuilder private func list(_ sessions: [Session], empty: String) -> some View {
        if sessions.isEmpty {
            Card { Text(empty).foregroundStyle(p.secondary) }
        } else {
            RowsCard(sessions) { ClientSessionRow(session: $0) }
        }
    }

    @ViewBuilder private var payment: some View {
        let rules = cabinet.rules
        let use = rules.packageUse(of: client), debt = rules.debt(client)
        let packages = Array(use.packages.reversed().filter { use.left($0) > 0 || !$0.paid })
        let finished = use.packages.count - packages.count
        // Здесь и вопросы «Оплатил(а)?», и неоплаченное: всё, что можно отметить.
        let money = rules.toAskPayment(client).map(Rules.Decision.askPayment) + rules.unpaid(client).map(Rules.Decision.unpaid)
            + rules.unpaidPackages(client).map(Rules.Decision.unpaidPackage)
        SectionHeader("Оплата и пакеты" + (debt > 0 ? " · долг \(Fmt.rub(debt))" : ""))
        if packages.isEmpty && money.isEmpty && finished == 0 {
            Card { Text("Пакетов и долгов нет").foregroundStyle(p.secondary) }
        }
        if !packages.isEmpty {
            RowsCard(packages) { k in
                Button { managed = k } label: {
                    HStack(spacing: 10) {
                        PackageRow(k, left: use.left(k), showsPrice: true)
                        Image(systemName: "ellipsis").foregroundStyle(p.tertiary)
                    }
                    .contentShape(Rectangle())
                }
                .buttonStyle(.plain)
            }
        }
        if finished > 0 { Card { ValueRow("Завершённых пакетов", value: "\(finished)") } }
        if !money.isEmpty { RowsCard(money) { DecisionRow(item: $0, client: client) } }
        Button("Добавить пакет сессий") { addingPackage = true }.buttonStyle(.secondary)
            .sheet(isPresented: $addingPackage) { NewPackageSheet(client: client) }
            .confirmationDialog(managed?.title ?? "", isPresented: Binding(get: { managed != nil }, set: { if !$0 { managed = nil } }),
                                titleVisibility: .visible, presenting: managed) { k in
                Button(k.paid ? "Отметить неоплаченным" : "Отметить оплаченным") {
                    cabinet.perform(Action.markPaid(k, of: client, !k.paid), notice: k.paid ? "Пакет ждёт оплаты" : "Пакет оплачен", undo: client.change)
                }
                Button("Удалить пакет", role: .destructive) {
                    cabinet.perform(Action.delete(k, of: client), notice: "Пакет удалён", undo: client.change)
                }
                Button("Отмена", role: .cancel) {}
            } message: { k in
                Text("С \(DayKey.date(k.start).map(Fmt.shortDay) ?? k.start) · прошло \(k.count - use.left(k)) из \(k.count)"
                     + (k.price > 0 ? " · \(Fmt.rub(k.price))" : "") + (k.paidAt.map { "\nОплачен \(Fmt.stamp($0))" } ?? ""))
            }
        Hint("Сессии списываются с пакета по порядку, начиная с его даты. Неявка тоже списывается. Клиент видит остаток и отметки об оплате.")
    }
}

/// Сессия в карточке клиента: время, статус, оплата и первая строка заметки.
struct ClientSessionRow: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    let session: Session

    var body: some View {
        NavigationLink(value: CoachRoute.session(session.id)) {
            HStack(spacing: 8) {
                content
                Image(systemName: "chevron.right").font(.footnote.weight(.semibold)).foregroundStyle(p.tertiary)
            }
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .sessionSwipe(session)
    }

    private var content: some View {
        VStack(alignment: .leading, spacing: 5) {
            Text(Fmt.session(session, now: cabinet.now))
            let tags = SessionTag.list(for: session, cabinet)
            if !tags.isEmpty { HStack(spacing: 6) { ForEach(tags) { Tag($0.id, color: $0.color(p)) } } }
            if !note.isEmpty { Text(note).font(.subheadline).foregroundStyle(p.secondary).lineLimit(1) }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(.vertical, 10)
    }

    private var note: String {
        [session.comment.isEmpty ? "" : "«\(session.comment)»",
         Fmt.firstLine(cabinet.snapshot.note(.coachSession, session: session.id)?.text ?? "")]
            .filter { !$0.isEmpty }.joined(separator: " ")
    }
}

struct NotesSection: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    let client: Client

    var body: some View {
        let notes = cabinet.rules.noteEntries(of: client.id)
        if notes.isEmpty {
            Card { Text("Заметок пока нет").foregroundStyle(p.secondary) }
        } else {
            RowsCard(notes, inset: 15) { NoteRow($0) }
        }
        NavigationLink("Новая заметка", value: NoteRoute.newNote(clientId: client.id)).buttonStyle(.secondary)
        Hint("Заметки к сессии пишутся в её карточке")
    }
}

/// «Данные о клиенте»: имя, контакты, заметки, анкета и статистика.
struct AboutClientView: View {
    @Environment(Cabinet.self) private var cabinet
    let clientId: String
    @State private var name = ""
    @State private var text = ""

    var body: some View {
        Screen {
            if let c = cabinet.snapshot.client(clientId) {
                SectionHeader("Имя и фамилия")
                AutoSaveField("Имя и фамилия", text: $name, saved: c.name, limit: 100, lines: 1, stripe: false) { cabinet.rename(clientId, $0) }
                Hint("Клиент тоже может поменять имя у себя")
                if !c.contact.isEmpty || !c.timeZone.isEmpty {
                    SectionHeader("Контакты")
                    Card(padding: 14) {
                        VStack(spacing: 0) {
                            if !c.contact.isEmpty { ContactRow(c.contact) }
                            if !c.timeZone.isEmpty { ValueRow("Часовой пояс", value: Fmt.zoneNow(c.timeZone, now: cabinet.now)) }
                        }
                    }
                }
                let about = cabinet.snapshot.about(clientId)
                SectionHeader("Заметки о клиенте")
                AutoSaveField("Имена близких, работа, важные события, гипотезы, договорённости о формате", text: $text,
                              saved: about?.text ?? "") { cabinet.saveAbout($0, of: clientId) }
                Hint("Видите только вы" + (about?.at.map { ". Изменено \(Fmt.stamp($0))" } ?? ""))
                IntakeAnswers(clientId: clientId)
                SectionHeader("Статистика")
                StatsGrid(cabinet.rules.stats(of: clientId))
            }
        }
        .scrollDismissesKeyboard(.interactively)
        .navigationTitle("Данные о клиенте")
        .inlineNavigationTitle()
        .onAppear { cabinet.markRead { $0.kind == .intake && $0.clientId == clientId } }
    }
}
