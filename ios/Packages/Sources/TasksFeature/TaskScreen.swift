import SwiftUI
import Core
import DesignSystem
import SharedViews

/// День, который можно не указывать: дедлайн.
struct DeadlineField: View {
    @Environment(\.palette) private var p
    @Binding var key: String?
    var from: Date = .distantPast

    var body: some View {
        if let day = key {
            HStack(spacing: 10) {
                DayField("Дедлайн", Binding(get: { day }, set: { key = $0 }), from: from)
                Button { key = nil } label: { Image(systemName: "xmark.circle.fill").foregroundStyle(p.tertiary).frame(width: 28, height: 44) }
                    .buttonStyle(.plain)
                    .accessibilityLabel("Убрать дедлайн")
            }
        } else {
            FieldRow("Дедлайн") {
                Button("Выбрать") { key = DayKey.of(Calendar.current.date(byAdding: .day, value: 7, to: Date()) ?? Date()) }
                    .foregroundStyle(p.accent)
            }
        }
    }
}

/// «Сессия» и «Большая цель» списком.
private struct SessionPicker: View {
    @Environment(Cabinet.self) private var cabinet
    let clientId: String
    @Binding var id: String
    var body: some View {
        let sessions = Array(cabinet.rules.past(of: clientId).reversed())
        FieldRow("Сессия") {
            Picker("Сессия", selection: $id) {
                if !sessions.contains(where: { $0.id == id }) { Text("До первой сессии").tag(id) }
                ForEach(sessions) { Text("После \(Fmt.shortDay($0.date))").tag($0.id) }
            }
            .labelsHidden()
        }
    }
}

private struct GoalPicker: View {
    @Environment(Cabinet.self) private var cabinet
    let clientId: String
    var current: String?
    @Binding var id: String
    var body: some View {
        let goals = cabinet.rules.goalChoices(for: clientId, current: current)
        if !goals.isEmpty {
            FieldRow("Цель") {
                Picker("Большая цель", selection: $id) {
                    Text("Без цели").tag("")
                    ForEach(goals) { Text($0.title).tag($0.id) }
                }
                .labelsHidden()
                .lineLimit(1)
            }
        }
    }
}

/// Новое задание. Обязательно только название.
public struct NewTaskSheet: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    @Environment(\.dismiss) private var dismiss
    let clientId: String
    let sessionId: String?
    let goalId: String?
    @State private var title = ""
    @State private var session = ""
    @State private var goal = ""
    @State private var deadline: String?
    @State private var ready = false
    @FocusState private var typing: Bool

    public init(clientId: String, sessionId: String? = nil, goalId: String? = nil) {
        self.clientId = clientId
        self.sessionId = sessionId
        self.goalId = goalId
    }

    private var isCoach: Bool { cabinet.account.role == .coach }

    public var body: some View {
        let empty = title.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty
        let hasPast = cabinet.rules.lastPast(of: clientId) != nil
        FormSheet("Новое задание", button: "Добавить", enabled: !empty, action: add) {
            TextBox("Что сделать до следующей встречи", $title, limit: Rules.taskTitleLimit, lines: 2).focused($typing)
            Card(padding: 14) {
                VStack(spacing: 0) {
                    if isCoach && hasPast {
                        SessionPicker(clientId: clientId, id: $session)
                    } else {
                        FieldRow("Сессия") { Text(Fmt.capitalized(cabinet.rules.sessionLabel(session))).foregroundStyle(p.secondary) }
                    }
                    RowDivider()
                    GoalPicker(clientId: clientId, id: $goal)
                    RowDivider()
                    DeadlineField(key: $deadline)
                }
            }
            Hint(isCoach ? "Цель и дедлайн необязательны. Шаги можно добавить в самом задании."
                 : "Своё задание относится к последней проведённой сессии. Коуч его увидит.")
        }
        .onAppear {
            guard !ready else { return }
            session = sessionId ?? cabinet.rules.lastPast(of: clientId)?.id ?? ""
            goal = goalId ?? ""
            ready = true
            typing = true
        }
    }

    private func add() {
        cabinet.addTask(title, clientId: clientId, sessionId: session.isEmpty ? nil : session, goalId: goal.isEmpty ? nil : goal, deadline: deadline)
        dismiss()
    }
}

/// Экран задания для обеих сторон.
struct TaskScreen: View {
    @Environment(Cabinet.self) private var cabinet
    let taskId: String
    @State private var deleting = false

    var body: some View {
        Group {
            // Пока экран закрывается после удаления, показываем то, что на нём было.
            if let t = cabinet.snapshot.task(taskId) ?? (deleting ? cabinet.snapshot.trash.first { $0.id == taskId } : nil) {
                TaskContent(task: t, deleting: $deleting)
            } else {
                Screen { Card { EmptyState(icon: "checklist", title: "Этого задания больше нет") } }
            }
        }
        .navigationTitle("Задание")
        .inlineNavigationTitle()
        .keepsTicked()
        .onAppear { cabinet.markRead { $0.targetId == taskId } }
        .onChange(of: cabinet.feed.events.count) { cabinet.markRead { $0.targetId == taskId } }
    }
}

private struct TaskContent: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    @Environment(\.dismiss) private var dismiss
    let task: TaskItem
    @Binding var deleting: Bool
    @State private var title = ""
    @State private var comment = ""
    @State private var step = ""
    @FocusState private var typingStep: Bool

    private var isCoach: Bool { cabinet.account.role == .coach }

    var body: some View {
        let mine = cabinet.rules.isMine(task)
        Screen {
            if mine {
                AutoSaveField("Задание", text: $title, saved: task.title, limit: Rules.taskTitleLimit, lines: 1, stripe: false) { cabinet.setTitle(task.id, $0) }
                    .font(.cardTitle)
                    .padding(.top, 8)
            } else {
                Text(task.title).font(.cardTitle).textSelection(.enabled).frame(maxWidth: .infinity, alignment: .leading).padding(.top, 8)
            }
            doneCard
            if isCoach && task.createdBy == .client { Hint("Клиент поставил это задание себе сам") }
            reactions
            details
            steps
            PhotoSection(task: task)
            comments
            if mine && !isCoach { Hint("Это задание вы поставили себе сами. Коуч его видит и может прокомментировать.") }
        }
        .scrollDismissesKeyboard(.interactively)
        .toolbar {
            if mine {
                ToolbarItem(placement: .primaryAction) {
                    Menu {
                        Button("Удалить задание", systemImage: "trash", role: .destructive) {
                            deleting = true
                            cabinet.delete(task)
                            dismiss()
                        }
                    } label: { Image(systemName: "ellipsis").frame(width: 36, height: 36) }
                    .accessibilityLabel("Ещё")
                }
            }
        }
    }

    private var doneCard: some View {
        Card(padding: 14) {
            Toggle(isOn: Binding(get: { task.done }, set: { cabinet.setDone(task.id, $0) })) {
                VStack(alignment: .leading, spacing: 2) {
                    Text("Выполнено")
                    if task.done, let by = task.doneBy, by != cabinet.account.role.rawValue {
                        Text("Отметил \(by == "coach" ? "коуч" : "клиент")" + (task.doneAt.map { " \(Fmt.stamp($0))" } ?? ""))
                            .font(.footnote).foregroundStyle(p.secondary)
                    }
                }
            }
            .tint(p.accent)
            .sparks(task.id)
        }
    }

    @ViewBuilder private var reactions: some View {
        if task.done && isCoach {
            SectionHeader("Реакция клиенту")
            Card(padding: 10) {
                HStack(spacing: 4) {
                    ForEach(TaskItem.cheers, id: \.self) { e in
                        let on = task.reactions.contains(e)
                        Button { cabinet.react(task.id, e) } label: {
                            Text(e).font(.title3).frame(maxWidth: .infinity, minHeight: 44)
                                .background(on ? p.accentSoft : .clear, in: RoundedRectangle(cornerRadius: 12, style: .continuous))
                        }
                        .buttonStyle(.plain)
                        .accessibilityAddTraits(on ? .isSelected : [])
                    }
                }
            }
            Hint("Клиент увидит реакцию под выполненным заданием")
        } else if task.done && !task.reactions.isEmpty {
            SectionHeader("Реакция коуча")
            Card { Text(task.reactions.joined(separator: " ")).font(.title2) }
        }
    }

    @ViewBuilder private var details: some View {
        let rules = cabinet.rules
        let edits = rules.canEdit(task)
        Card(padding: 14) {
            VStack(spacing: 0) {
                if isCoach && rules.lastPast(of: task.clientId) != nil {
                    SessionPicker(clientId: task.clientId, id: Binding(get: { task.sessionId ?? "" }, set: { cabinet.setSession(task.id, $0.isEmpty ? nil : $0) }))
                } else {
                    FieldRow("Сессия") { Text(Fmt.capitalized(rules.sessionLabel(task.sessionId))).foregroundStyle(p.secondary) }
                }
                if edits {
                    RowDivider()
                    GoalPicker(clientId: task.clientId, current: task.goalId,
                               id: Binding(get: { cabinet.snapshot.goal(task.goalId)?.id ?? "" }, set: { cabinet.setGoal(task.id, $0.isEmpty ? nil : $0) }))
                    RowDivider()
                    DeadlineField(key: Binding(get: { task.deadline }, set: { cabinet.setDeadline(task.id, $0) }))
                } else if let d = rules.deadline(task.deadline, done: task.done) {
                    RowDivider()
                    FieldRow("Дедлайн") { Text(d.text).foregroundStyle(d.overdue ? p.danger : p.secondary) }
                }
                if let g = cabinet.snapshot.goal(task.goalId) {
                    RowDivider()
                    NavigationLink(value: WorkRoute.goal(g.id)) {
                        ActionLabel(title: edits ? "Открыть большую цель" : g.title, icon: "target", chevron: true)
                    }
                    .buttonStyle(.plain)
                }
            }
        }
        if !edits { Hint("Сессию, цель и дедлайн этого задания задаёт коуч") }
    }

    @ViewBuilder private var steps: some View {
        SectionHeader("Шаги" + (task.steps.isEmpty ? "" : " · \(task.stepsDone) из \(task.steps.count)"))
        Card(padding: 14) {
            VStack(alignment: .leading, spacing: 0) {
                if !task.steps.isEmpty { PercentBar(task.stepsPercent).padding(.bottom, 6) }
                ForEach(task.steps) { s in
                    HStack(alignment: .top, spacing: 8) {
                        StepLine(step: s, taskId: task.id)
                        Button { cabinet.removeStep(s.id, of: task.id) } label: {
                            Image(systemName: "trash").font(.footnote).foregroundStyle(p.tertiary).frame(width: 32, height: 28)
                        }
                        .buttonStyle(.plain)
                        .accessibilityLabel("Удалить шаг: \(s.text)")
                    }
                    .padding(.vertical, 8)
                    RowDivider(inset: 34)
                }
                HStack(spacing: 10) {
                    Image(systemName: "plus").foregroundStyle(p.accent).frame(width: 24)
                    TextField("Новый шаг", text: $step)
                        .focused($typingStep)
                        .submitLabel(.done)
                        .onSubmit(addStep)
                    if !step.trimmingCharacters(in: .whitespaces).isEmpty {
                        Button("Добавить", action: addStep).font(.subheadline.weight(.semibold)).foregroundStyle(p.accent)
                    }
                }
                .frame(minHeight: 44)
            }
        }
        Hint(task.steps.isEmpty ? "Если в задании несколько действий, разбейте его на шаги: так виден прогресс"
             : "Когда отмечены все шаги, задание выполнено. Шаги видят и коуч, и клиент.")
    }

    private func addStep() {
        guard !step.trimmingCharacters(in: .whitespaces).isEmpty else { return }
        cabinet.addStep(step, to: task.id)
        step = ""
        typingStep = true
    }

    @ViewBuilder private var comments: some View {
        if isCoach {
            if !task.comment.isEmpty { TextSection("Комментарий клиента", task.comment, by: .client) }
            SectionHeader("Ваш комментарий")
            AutoSaveField("Поддержите, уточните или предложите следующий шаг", text: $comment, saved: task.coachComment,
                          limit: Rules.summaryLimit, lines: 2) { cabinet.setComment(task.id, $0) }
            Hint("Клиент увидит комментарий под заданием")
        } else {
            SectionHeader("Комментарий для коуча")
            AutoSaveField("Что получилось, что было трудно, что заметили", text: $comment, saved: task.comment,
                          limit: Rules.textLimit, lines: 2) { cabinet.setComment(task.id, $0) }
            Hint("Коуч увидит комментарий в вашей карточке")
            if !task.coachComment.isEmpty { TextSection("Комментарий коуча", task.coachComment, by: .coach) }
        }
    }
}
