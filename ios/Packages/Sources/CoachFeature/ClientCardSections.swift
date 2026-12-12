import SwiftUI
import Core
import DesignSystem
import SharedViews

private struct TaskGroup: Identifiable {
    let id: String
    let tasks: [TaskItem]
}

/// «Обзор»: задания, цели в работе, что пришло от клиента.
struct OverviewSection: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    let client: Client
    let onGoals: () -> Void

    var body: some View {
        let rules = cabinet.rules
        let open = rules.openTasks(of: client.id), done = rules.recentlyDone(of: client.id)
        SectionHeader("Задания")
        if open.isEmpty {
            Card { Text(done.isEmpty ? "Заданий пока нет" : "Все задания выполнены").foregroundStyle(p.secondary) }
        }
        ForEach(rules.bySession(open).map { TaskGroup(id: $0.title, tasks: $0.tasks) }) { g in
            Card(padding: 14) {
                VStack(alignment: .leading, spacing: 0) {
                    Text(g.id).font(.footnote.weight(.semibold)).foregroundStyle(p.secondary)
                    ForEach(g.tasks) { TaskRow($0) }
                }
            }
        }
        if !done.isEmpty {
            SectionHeader("Недавно выполненные")
            RowsCard(done, inset: 36) { TaskRow($0, showsSession: true) }
        }

        let goals = rules.goals(of: client.id).filter { $0.status != .done }
        SectionHeader("Большие цели") { Button("Все цели", action: onGoals) }
        if goals.isEmpty {
            Card { Text("Целей пока нет").foregroundStyle(p.secondary) }
        } else {
            RowsCard(goals) { GoalRow(goal: $0) }
        }

        SectionHeader("От клиента")
        Card(padding: 14) {
            VStack(alignment: .leading, spacing: 0) {
                let diary = rules.diary(of: client.id)
                ValueRow("Дневник", subtitle: diary.first.map {
                    "\(diary.count) \(Fmt.plural(diary.count, "запись", "записи", "записей")), последняя \(rules.diaryDay($0.day).lowercased())"
                } ?? "Клиент пока не делился записями")
                RowDivider()
                review
                RowDivider()
                NavigationLink(value: CoachRoute.about(client.id)) {
                    ValueRow("Анкета и данные", subtitle: "Ответы, заметки о клиенте, статистика", showsChevron: true)
                }
                .buttonStyle(.plain)
            }
        }
    }

    @ViewBuilder private var review: some View {
        let r = cabinet.snapshot.review(of: client.id)
        let waiting = client.reviewRequestedAt.map { $0 > (r?.at ?? .distantPast) } ?? false
        if let r {
            VStack(alignment: .leading, spacing: 4) {
                HStack {
                    Text("Отзыв")
                    Spacer()
                    Text(String(repeating: "★", count: max(0, min(r.stars ?? 0, 5)))).foregroundStyle(p.accent)
                        .accessibilityLabel("\(r.stars ?? 0) из 5")
                }
                Text(r.text.isEmpty ? "Без текста" : r.text).font(.subheadline).foregroundStyle(p.secondary).lineLimit(3)
                if r.publishable { Tag("Можно публиковать", color: p.success) }
                if waiting { Text("Попросили обновить, ждём ответа").font(.footnote).foregroundStyle(p.secondary) }
            }
            .padding(.vertical, 11)
        } else {
            ValueRow("Отзыв", subtitle: waiting ? "Запрошен, ждём ответа" : "Пока нет")
        }
    }
}

struct GoalRow: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    let goal: Goal

    var body: some View {
        let tasks = cabinet.snapshot.tasks(of: goal.clientId).filter { $0.goalId == goal.id }
        let done = tasks.filter(\.done).count
        let finished = goal.status == .done
        let deadline = cabinet.rules.deadline(goal.deadline, done: finished)
        let details = [
            finished ? goal.doneAt.map { "достигнута \(Fmt.shortDay($0))" } : nil,
            tasks.isEmpty ? nil : "задания: \(done) из \(tasks.count)",
            goal.lastMark.map { "оценка \($0.value) из 10" },
            deadline?.text,
        ].compactMap { $0 }.joined(separator: " · ")
        VStack(alignment: .leading, spacing: 6) {
            HStack(alignment: .firstTextBaseline) {
                Text(goal.title).foregroundStyle(finished ? p.secondary : p.text)
                Spacer(minLength: 8)
                if goal.status != .active { Tag(goal.status.title, color: finished ? p.success : nil) }
            }
            if !details.isEmpty {
                Text(Fmt.capitalized(details)).font(.footnote).foregroundStyle(deadline?.overdue == true ? p.danger : p.secondary)
            }
            if !tasks.isEmpty && !finished { ThinProgress(Double(done) / Double(tasks.count)) }
        }
        .padding(.vertical, 11)
    }
}

/// «Сессии»: будущие, прошедшие, частота и оплата.
struct SessionsSection: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    let client: Client
    let onFrequency: () -> Void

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
        if !packages.isEmpty { RowsCard(packages) { PackageRow($0, left: use.left($0), showsPrice: true) } }
        if finished > 0 { Card { ValueRow("Завершённых пакетов", value: "\(finished)") } }
        if !money.isEmpty { RowsCard(money) { DecisionRow(item: $0, client: client) } }
    }
}

/// Сессия в карточке клиента: время, статус, оплата и первая строка заметки.
struct ClientSessionRow: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    let session: Session

    var body: some View {
        VStack(alignment: .leading, spacing: 5) {
            Text(Fmt.session(session, now: cabinet.now))
            let tags = self.tags
            if !tags.isEmpty {
                HStack(spacing: 6) { ForEach(tags, id: \.0) { Tag($0.0, color: $0.1) } }
            }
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

    private var tags: [(String, Color?)] {
        let s = session, now = cabinet.now
        var out: [(String, Color?)] = []
        if s.noShow { out.append(("Неявка", p.danger)) } else {
            switch s.status {
            case .cancelled: out.append(s.late ? ("Поздняя отмена", p.danger) : ("Отменена", nil))
            case .declined: out.append((s.declinedBy == "client" ? "Отклонил клиент" : "Отклонена", nil))
            case .pending where s.end <= now: out.append(("Не подтверждена", nil))
            case .pending: out.append((s.waitsClient ? "Ждёт клиента" : s.movedFrom != nil ? "Перенос" : "Ждёт подтверждения", p.warning))
            case .confirmed where s.date <= now && s.end > now: out.append(("Идёт", p.accent))
            case .confirmed where s.visit != nil && s.date > now: out.append(("Придёт", p.success))
            case .confirmed: break
            }
        }
        if s.isPast(now), let c = cabinet.snapshot.client(s.clientId) {
            if let used = cabinet.rules.packageUse(of: c).bySession[s.id] {
                out.append(("Пакет \(used.index)/\(used.package.count)", nil))
            } else if s.payment == .unpaid {
                out.append(("Не оплачена", p.warning))
            }
        }
        return out
    }
}

struct GoalsSection: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    let client: Client

    var body: some View {
        let goals = cabinet.rules.goals(of: client.id)
        let archived = cabinet.snapshot.goals(of: client.id).filter(\.isArchived).count
        SectionHeader("Большие цели")
        if goals.isEmpty {
            Card { Text("Целей пока нет").foregroundStyle(p.secondary) }
        } else {
            RowsCard(goals) { GoalRow(goal: $0) }
        }
        Card(padding: 14) {
            VStack(spacing: 0) {
                if archived > 0 {
                    ValueRow("Архив целей", value: "\(archived)")
                    RowDivider()
                }
                NavigationLink(value: CoachRoute.tasks(client.id)) {
                    ValueRow("Все задания", value: "\(cabinet.snapshot.tasks(of: client.id).count)", showsChevron: true)
                }
                .buttonStyle(.plain)
            }
        }
    }
}

/// Все задания клиента по сессиям: сначала открытые, потом выполненные.
struct AllTasksView: View {
    @Environment(Cabinet.self) private var cabinet
    let clientId: String

    var body: some View {
        let tasks = cabinet.snapshot.tasks(of: clientId)
        let groups = cabinet.rules.bySession(tasks.filter { !$0.done } + tasks.filter(\.done)).map { TaskGroup(id: $0.title, tasks: $0.tasks) }
        Screen {
            if groups.isEmpty { Card { EmptyState(icon: "checklist", title: "Заданий пока нет") } }
            ForEach(groups) { g in
                SectionHeader(g.id)
                RowsCard(g.tasks, inset: 36) { TaskRow($0) }
            }
        }
        .navigationTitle("Все задания")
        .inlineNavigationTitle()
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
            RowsCard(notes) { n in
                VStack(alignment: .leading, spacing: 3) {
                    Text(n.title.isEmpty ? Fmt.firstLine(n.text) : n.title).lineLimit(1)
                    if !n.title.isEmpty && !n.text.isEmpty {
                        Text(Fmt.firstLine(n.text)).font(.subheadline).foregroundStyle(p.secondary).lineLimit(1)
                    }
                    Text(n.label + (n.sent ? " · отправлено" : "")).font(.footnote).foregroundStyle(n.fromClient ? p.client : p.secondary)
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(.vertical, 10)
            }
        }
    }
}

/// «Данные»: контакты, заметка о клиенте, анкета и статистика.
struct AboutClientView: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    let clientId: String
    @State private var text = ""
    @State private var loaded = false
    @FocusState private var editing: Bool

    private var saved: String { cabinet.snapshot.about(clientId)?.text ?? "" }

    var body: some View {
        Screen {
            if let c = cabinet.snapshot.client(clientId) {
                if !c.contact.isEmpty || !c.timeZone.isEmpty {
                    SectionHeader("Контакты")
                    Card(padding: 14) {
                        VStack(spacing: 0) {
                            if !c.contact.isEmpty { ValueRow("Связь", value: c.contact).textSelection(.enabled) }
                            if !c.timeZone.isEmpty { ValueRow("Часовой пояс", value: Fmt.zoneNow(c.timeZone, now: cabinet.now)) }
                        }
                    }
                }
                SectionHeader("Заметка о клиенте")
                TextField("Имена близких, работа, договорённости", text: $text, axis: .vertical)
                    .lineLimit(4...)
                    .focused($editing)
                    .padding(.vertical, 12)
                    .fieldStyle()
                Text("Видите только вы").font(.footnote).foregroundStyle(p.secondary).frame(maxWidth: .infinity, alignment: .leading)
                intake
                stats
            }
        }
        .scrollDismissesKeyboard(.interactively)
        .navigationTitle("Данные")
        .inlineNavigationTitle()
        .toolbar {
            if editing { ToolbarItem(placement: .confirmationAction) { Button("Готово") { editing = false } } }
        }
        .onAppear {
            if !loaded {
                text = saved
                loaded = true
            }
        }
        .onChange(of: saved) { if !editing { text = saved } }
        .onChange(of: editing) { if !editing { save() } }
        .onDisappear(perform: save)
    }

    private func save() {
        guard loaded, text != saved else { return }
        cabinet.perform(Action.saveAbout(text, of: clientId, in: cabinet.snapshot))
    }

    @ViewBuilder private var intake: some View {
        let profile = cabinet.snapshot.profile
        let answers = cabinet.snapshot.intake(of: clientId).flatMap { $0.sent ? $0.answers : nil }
        if answers != nil || (profile.intakeOn && !profile.questions.isEmpty) {
            SectionHeader("Анкета знакомства")
            if let answers {
                RowsCard(profile.questions) { q in
                    VStack(alignment: .leading, spacing: 4) {
                        Text(q.text).font(.subheadline).foregroundStyle(p.secondary)
                        Text(answers[q.id].flatMap { $0.isEmpty ? nil : $0 } ?? "Без ответа").textSelection(.enabled)
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(.vertical, 10)
                }
            } else {
                Card { Text("Клиент ещё не заполнил анкету").foregroundStyle(p.secondary) }
            }
        }
    }

    @ViewBuilder private var stats: some View {
        let s = cabinet.rules.stats(of: clientId)
        SectionHeader("Статистика")
        LazyVGrid(columns: [GridItem(.flexible(), spacing: 12), GridItem(.flexible())], spacing: 12) {
            tile("\(s.sessions)", "Сессий проведено")
            tile(Fmt.hours(s.minutes), "Часов сессий")
            tile("\(s.goalsDone) из \(s.goals)", "Целей достигнуто")
            tile("\(s.tasksDone) из \(s.tasks)", "Заданий выполнено")
        }
    }

    private func tile(_ value: String, _ label: String) -> some View {
        Card {
            VStack(alignment: .leading, spacing: 4) {
                Text(value).font(.system(size: 24, weight: .semibold, design: .serif))
                Text(label).font(.footnote).foregroundStyle(p.secondary)
            }
        }
    }
}
