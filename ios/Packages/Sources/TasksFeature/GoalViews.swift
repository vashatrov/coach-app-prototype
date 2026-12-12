import SwiftUI
import Core
import DesignSystem
import SharedViews

/// Большая цель в списке: галочка «достигнута», задания, оценка, срок.
public struct GoalRow: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    let goal: Goal
    public init(_ goal: Goal) { self.goal = goal }

    public var body: some View {
        let progress = Rules.Progress(cabinet.rules.tasks(of: goal))
        let finished = goal.status == .done
        let deadline = cabinet.rules.deadline(goal.deadline, done: finished)
        let details = [
            finished ? goal.doneAt.map { "достигнута \(Fmt.shortDay($0))" } : nil,
            progress.all == 0 ? nil : "задания: \(progress.done) из \(progress.all)",
            goal.lastMark.map { "оценка \($0.value) из 10" },
        ].compactMap { $0 }.joined(separator: " · ")
        HStack(alignment: .top, spacing: 12) {
            CheckButton(done: finished, label: finished ? "Снять отметку «достигнута»: \(goal.title)" : "Цель достигнута: \(goal.title)", id: goal.id) {
                cabinet.setGoalDone(goal.id, !finished)
            }
            NavigationLink(value: WorkRoute.goal(goal.id)) {
                HStack(alignment: .top, spacing: 8) {
                    VStack(alignment: .leading, spacing: 6) {
                        Text(goal.title)
                            .fontWeight(.medium)
                            .strikethrough(finished, color: p.tertiary)
                            .foregroundStyle(finished ? p.secondary : p.text)
                            .multilineTextAlignment(.leading)
                        if goal.status == .paused || cabinet.isNew(goal.id) {
                            HStack(spacing: 6) {
                                if goal.status == .paused { Tag(goal.status.title) }
                                NewTag(id: goal.id)
                            }
                        }
                        if !details.isEmpty || deadline != nil {
                            (Text(Fmt.capitalized(details)).foregroundStyle(p.secondary)
                             + Text(deadline.map { (details.isEmpty ? "" : " · ") + (details.isEmpty ? Fmt.capitalized($0.text) : $0.text) } ?? "")
                                .foregroundStyle(deadline?.overdue == true ? p.danger : p.secondary))
                                .font(.footnote)
                                .multilineTextAlignment(.leading)
                        }
                        if progress.all > 0 && !finished { ThinProgress(Double(progress.done) / Double(progress.all), completes: true) }
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                    Image(systemName: "chevron.right").font(.footnote.weight(.semibold)).foregroundStyle(p.tertiary).padding(.top, 4)
                }
                .contentShape(Rectangle())
            }
            .buttonStyle(.plain)
        }
        .padding(.vertical, 11)
    }
}

/// Задания под целью: три открытых с шагами, остальные по кнопке.
private struct GoalTree: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    let tasks: [TaskItem]
    @State private var expanded = false

    var body: some View {
        let rules = cabinet.rules
        let tree = rules.tree(tasks, expanded: expanded)
        VStack(alignment: .leading, spacing: 0) {
            if tree.shown.isEmpty {
                Text(tasks.isEmpty ? "Заданий к этой цели пока нет" : "Все задания выполнены")
                    .font(.subheadline).foregroundStyle(p.secondary).padding(.vertical, 10)
            }
            ForEach(Array(tree.shown.enumerated()), id: \.element.id) { i, t in
                if i > 0 { RowDivider(inset: 36) }
                TaskRow(t, showsSession: true, showsGoal: false, showsSteps: rules.isOpen(t))
            }
            if tree.more != nil || tree.canCollapse {
                Button { withAnimation(.easeOut(duration: 0.2)) { expanded.toggle() } } label: {
                    HStack {
                        Text(expanded ? "Свернуть" : "Показать все задания").foregroundStyle(p.accent)
                        Spacer()
                        if let more = tree.more { Text(more).foregroundStyle(p.secondary) }
                    }
                    .font(.subheadline)
                    .frame(minHeight: 40)
                    .contentShape(Rectangle())
                }
                .buttonStyle(.plain)
            }
        }
    }
}

/// Вкладка «Задания» у клиента: цели с заданиями, задания без цели, достигнутые цели, статистика.
public struct ClientWork: View {
    @Environment(Cabinet.self) private var cabinet
    let clientId: String
    public init(clientId: String) { self.clientId = clientId }

    public var body: some View {
        let rules = cabinet.rules
        let goals = rules.goals(of: clientId)
        let ahead = goals.filter { $0.status != .done }, reached = goals.filter { $0.status == .done }
        let free = rules.tasksWithoutGoal(of: clientId)
        if goals.isEmpty {
            Card { EmptyState(icon: "target", title: "Больших целей пока нет", text: "Вы поставите их вместе с коучем на сессии") }
        }
        if !ahead.isEmpty { SectionHeader("Большие цели") }
        ForEach(ahead) { g in
            Card(padding: 14) {
                VStack(alignment: .leading, spacing: 0) {
                    GoalRow(g)
                    RowDivider()
                    GoalTree(tasks: rules.tasks(of: g))
                }
            }
        }
        if !free.isEmpty {
            SectionHeader("Задания без большой цели")
            Card(padding: 14) { GoalTree(tasks: free) }
        }
        if !reached.isEmpty {
            SectionHeader("Достигнутые цели")
            RowsCard(reached, inset: 36) { GoalRow($0) }
            Hint("Откройте цель, чтобы записать, что помогло и что мешало")
        }
        TaskLinks(clientId: clientId, showsArchive: true)
        SectionHeader("Статистика")
        StatsGrid(rules.stats(of: clientId))
    }
}

/// «Цели» в карточке клиента у коуча.
public struct CoachGoals: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    let clientId: String
    @State private var adding = false
    public init(clientId: String) { self.clientId = clientId }

    public var body: some View {
        let goals = cabinet.rules.goals(of: clientId), archived = cabinet.rules.archivedGoals(of: clientId).count
        let tasks = cabinet.snapshot.tasks(of: clientId).count
        SectionHeader("Большие цели")
        if goals.isEmpty {
            Card { Text("Целей пока нет").foregroundStyle(p.secondary) }
        } else {
            RowsCard(goals, inset: 36) { GoalRow($0) }
        }
        Card(padding: 14) {
            VStack(spacing: 0) {
                Button { adding = true } label: { ActionLabel(title: "Новая большая цель", icon: "plus") }.buttonStyle(.plain)
                if archived > 0 {
                    RowDivider(inset: 36)
                    NavigationLink(value: WorkRoute.goalArchive(clientId: clientId)) {
                        ActionLabel(title: "Архив целей", icon: "archivebox", value: "\(archived)", chevron: true)
                    }
                    .buttonStyle(.plain)
                }
                RowDivider(inset: 36)
                NavigationLink(value: WorkRoute.allTasks(clientId: clientId)) {
                    ActionLabel(title: "Все задания", icon: "checklist", value: "\(tasks)", chevron: true)
                }
                .buttonStyle(.plain)
            }
        }
        .sheet(isPresented: $adding) { NewGoalSheet(clientId: clientId) }
    }
}

/// Новая большая цель. Ставит коуч.
public struct NewGoalSheet: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.dismiss) private var dismiss
    let clientId: String
    @State private var title = ""
    @State private var deadline: String?
    @FocusState private var typing: Bool
    public init(clientId: String) { self.clientId = clientId }

    public var body: some View {
        let active = cabinet.rules.activeGoals(of: clientId)
        FormSheet("Новая большая цель", button: "Добавить", enabled: !title.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty, action: {
            cabinet.addGoal(title, clientId: clientId, deadline: deadline)
            dismiss()
        }) {
            TextBox("Например, сменить работу к лету", $title, limit: Rules.goalTitleLimit, lines: 2).focused($typing)
            Card(padding: 14) { DeadlineField(key: $deadline, from: Calendar.current.startOfDay(for: Date())) }
            Hint("К большой цели клиент идёт несколько сессий. Поставьте её вместе, дедлайн необязателен."
                 + (active >= Rules.goalsAtOnce ? " В работе уже \(active) \(Fmt.plural(active, "цель", "цели", "целей")), лучше держать не больше трёх." : ""))
        }
        .presentationDetents([.medium, .large])
        .onAppear { typing = true }
    }
}

private let summaryPlaceholder = "Что помогло достичь цели? Что мешало? Что возьмёте с собой дальше?"

/// «Цель достигнута 🎉»: клиент записывает итоги или откладывает.
public struct GoalSummarySheet: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.dismiss) private var dismiss
    let goalId: String
    @State private var text = ""
    public init(goalId: String) { self.goalId = goalId }

    public var body: some View {
        let goal = cabinet.snapshot.goal(goalId)
        FormSheet("Цель достигнута 🎉", button: "Готово", cancel: "Потом", onCancel: {
            cabinet.notice = Notice("Итоги можно дописать на экране цели")
        }, action: {
            if !text.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty, text != goal?.summary {
                cabinet.setSummary(goalId, text, notice: "Итоги сохранены")
            }
            dismiss()
        }) {
            Text(goal?.title ?? "").font(.cardTitle).frame(maxWidth: .infinity, alignment: .leading)
            TextBox(summaryPlaceholder, $text, limit: Rules.summaryLimit, lines: 5)
            Hint("Запишите итоги, пока свежо: коуч их увидит. Можно пропустить и дописать потом.")
        }
        .presentationDetents([.medium, .large])
        .onAppear { if text.isEmpty { text = goal?.summary ?? "" } }
    }
}

/// «Архив целей»: вернуть могут обе стороны.
struct GoalArchiveScreen: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    let clientId: String

    var body: some View {
        let goals = cabinet.rules.archivedGoals(of: clientId)
        Screen {
            if goals.isEmpty {
                Card { EmptyState(icon: "archivebox", title: "Архив пуст", text: "Сюда попадают большие цели, убранные из списков") }.padding(.top, 8)
            } else {
                RowsCard(goals) { g in
                    HStack(spacing: 12) {
                        NavigationLink(value: WorkRoute.goal(g.id)) {
                            VStack(alignment: .leading, spacing: 3) {
                                Text(g.title).multilineTextAlignment(.leading)
                                Text(details(g)).font(.footnote).foregroundStyle(p.secondary).multilineTextAlignment(.leading)
                            }
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .contentShape(Rectangle())
                        }
                        .buttonStyle(.plain)
                        Button("Вернуть") { cabinet.unarchiveGoal(g.id) }.buttonStyle(.miniPrimary).frame(width: 96)
                    }
                    .padding(.vertical, 10)
                }
                .padding(.top, 8)
                Hint("Цель в архиве не видна в списках, её оценки и задания сохраняются. Вернуть цель могут и клиент, и коуч.")
            }
        }
        .navigationTitle("Архив целей")
        .inlineNavigationTitle()
    }

    private func details(_ g: Goal) -> String {
        let count = cabinet.rules.tasks(of: g).count
        let other = g.archivedBy.map { $0 != cabinet.account.role.rawValue } ?? false
        return g.archivedSince + (other ? (g.archivedBy == "coach" ? " · убрал коуч" : " · убрал клиент") : "") + (count > 0 ? " · заданий: \(count)" : "")
    }
}

extension Goal {
    var archivedSince: String { archivedAt.map { $0 == .distantPast ? "В архиве" : "В архиве с \(Fmt.shortDay($0))" } ?? "" }
}
