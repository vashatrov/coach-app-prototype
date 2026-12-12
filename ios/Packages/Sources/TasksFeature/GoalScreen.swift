import SwiftUI
import Core
import DesignSystem
import SharedViews

/// Экран большой цели для обеих сторон.
struct GoalScreen: View {
    @Environment(Cabinet.self) private var cabinet
    let goalId: String
    /// Удалённая цель, пока экран закрывается.
    @State private var gone: Goal?

    var body: some View {
        Group {
            if let g = cabinet.snapshot.goal(goalId) ?? gone {
                GoalContent(goal: g, gone: $gone)
            } else {
                Screen { Card { EmptyState(icon: "target", title: "Этой цели больше нет") } }
            }
        }
        .navigationTitle("Большая цель")
        .inlineNavigationTitle()
        .keepsTicked()
        .onAppear { cabinet.markRead { $0.targetId == goalId } }
        .onChange(of: cabinet.feed.events.count) { cabinet.markRead { $0.targetId == goalId } }
    }
}

private struct GoalContent: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    @Environment(\.dismiss) private var dismiss
    let goal: Goal
    @Binding var gone: Goal?
    @State private var title = ""
    @State private var summary = ""
    @State private var mark: Double?
    @State private var removing = false

    private var isCoach: Bool { cabinet.account.role == .coach }
    private var isDone: Bool { goal.status == .done }

    var body: some View {
        Screen {
            if goal.isArchived { archived.padding(.top, 8) }
            if isCoach {
                AutoSaveField("Цель", text: $title, saved: goal.title, limit: Rules.goalTitleLimit, lines: 1, stripe: false) { cabinet.setGoalTitle(goal.id, $0) }
                    .font(.cardTitle)
                    .padding(.top, 8)
            } else {
                Text(goal.title).font(.screenTitle).frame(maxWidth: .infinity, alignment: .leading).padding(.top, 8)
            }
            status
            if isDone { reflections }
            tasks
            progress
            if isCoach || !goal.isArchived {
                Button("Удалить цель") { removing = true }.font(.body.weight(.medium)).foregroundStyle(p.danger).frame(minHeight: 44)
                    .confirmationDialog("Удалить цель?", isPresented: $removing, titleVisibility: .visible) {
                        Button(isCoach ? "Удалить" : "Убрать в архив", role: .destructive) {
                            if isCoach {
                                gone = goal
                                cabinet.deleteGoal(goal.id)
                            } else {
                                cabinet.archiveGoal(goal.id)
                            }
                            dismiss()
                        }
                        Button("Не удалять", role: .cancel) {}
                    } message: {
                        Text(isCoach ? "Оценки клиента удалятся, задания останутся, только без цели. Вернуть цель не получится."
                             : "Цель уйдёт в архив вместе с оценками. Вернуть её можно из «Архива целей» во вкладке «Задания». Коуч увидит это.")
                    }
            }
        }
        .scrollDismissesKeyboard(.interactively)
    }

    private var archived: some View {
        let mine = goal.archivedBy == cabinet.account.role.rawValue
        let who = mine ? "Вы убрали" : isCoach ? "Клиент убрал" : "Коуч убрал"
        return Card {
            HStack(spacing: 12) {
                VStack(alignment: .leading, spacing: 2) {
                    Text(goal.archivedSince)
                    Text(who + " цель из списков").font(.footnote).foregroundStyle(p.secondary)
                }
                Spacer(minLength: 8)
                Button("Вернуть") { cabinet.unarchiveGoal(goal.id) }.buttonStyle(.miniPrimary).frame(width: 96)
            }
        }
    }

    @ViewBuilder private var status: some View {
        Card(padding: 14) {
            VStack(spacing: 0) {
                Toggle(isOn: Binding(get: { isDone }, set: { cabinet.setGoalDone(goal.id, $0) })) {
                    VStack(alignment: .leading, spacing: 2) {
                        Text("Цель достигнута")
                        if isDone, let at = goal.doneAt { Text(Fmt.shortDay(at)).font(.footnote).foregroundStyle(p.secondary) }
                    }
                }
                .tint(p.accent)
                .frame(minHeight: 46)
                .sparks(goal.id)
                if !isDone {
                    let paused = goal.status == .paused
                    RowDivider()
                    Button { cabinet.setGoalPaused(goal.id, !paused) } label: {
                        HStack {
                            ActionLabel(title: paused ? "Вернуть в работу" : "Отложить цель", icon: paused ? "play" : "pause")
                            if paused { Tag(goal.status.title) }
                        }
                    }
                    .buttonStyle(.plain)
                }
                if isCoach {
                    RowDivider()
                    DeadlineField(key: Binding(get: { goal.deadline }, set: { cabinet.setGoalDeadline(goal.id, $0) }))
                } else if let d = cabinet.rules.deadline(goal.deadline, done: isDone) {
                    RowDivider()
                    FieldRow("Дедлайн") { Text(d.text).foregroundStyle(d.overdue ? p.danger : p.secondary) }
                }
            }
        }
        if let by = goal.statusBy, by != cabinet.account.role.rawValue, let at = goal.statusAt, at != .distantPast {
            Hint("\(isCoach ? "Клиент сменил" : "Коуч сменил") статус \(Fmt.stamp(at))")
        }
    }

    @ViewBuilder private var reflections: some View {
        if isCoach {
            TextSection("Что помогло, что мешало", goal.summary.isEmpty ? "Клиент пока не написал итоги" : goal.summary, by: goal.summary.isEmpty ? nil : .client)
            if !goal.summary.isEmpty, let at = goal.summaryAt, at != .distantPast { Hint("Клиент написал \(Fmt.stamp(at))") }
        } else {
            SectionHeader("Что помогло, что мешало")
            AutoSaveField("Что помогло достичь цели? Что мешало? Что возьмёте с собой дальше?", text: $summary, saved: goal.summary,
                          limit: Rules.summaryLimit, lines: 3) { cabinet.setSummary(goal.id, $0) }
            Hint("Коуч увидит ваши итоги. Дописать можно в любой момент.")
        }
    }

    @ViewBuilder private var tasks: some View {
        let rules = cabinet.rules
        let groups = rules.bySession(rules.tasks(of: goal))
        SectionHeader("Задания")
        if groups.isEmpty { Card { Text("К этой цели пока нет заданий").foregroundStyle(p.secondary) } }
        ForEach(groups) { TasksCard(tasks: $0.tasks, title: $0.title, showsGoal: false) }
        Card(padding: 14) { AddTaskButton(clientId: goal.clientId, goalId: goal.id) }
    }

    @ViewBuilder private var progress: some View {
        let done = Rules.Progress(cabinet.rules.tasks(of: goal))
        let value = Int(mark ?? Double(goal.lastMark?.value ?? 5))
        SectionHeader("Прогресс")
        Card(padding: 14) {
            VStack(alignment: .leading, spacing: 0) {
                if done.all > 0 {
                    ProgressSummary(done)
                    RowDivider()
                }
                if let last = goal.lastMark {
                    ValueRow(isCoach ? "Самооценка клиента" : "Ваша самооценка", value: "\(last.value) из 10")
                    MarkChart(marks: goal.marks).padding(.bottom, 12)
                    RowDivider()
                }
                HStack {
                    Text(isCoach ? "Оценка сейчас" : "Насколько вы ближе?")
                    Spacer()
                    Text("\(value) из 10").fontWeight(.semibold).monospacedDigit()
                }
                .padding(.top, 14)
                Slider(value: Binding(get: { Double(value) }, set: { mark = $0.rounded() }), in: 1...10, step: 1) { Text("Оценка от 1 до 10") }
                    .tint(p.accent)
                    .padding(.vertical, 8)
                Button("Записать оценку") {
                    cabinet.addMark(goal.id, value)
                    mark = nil
                }
                .buttonStyle(.mini)
                .padding(.bottom, 4)
            }
        }
        Hint(isCoach ? "Спросите клиента на сессии, насколько он ближе к цели, от 1 до 10. Из оценок строится график."
             : "Отмечайте на каждой сессии, насколько вы ближе к цели. Из оценок строится график, его видит и коуч.")
    }
}

/// График самооценки от 1 до 10 с датами.
private struct MarkChart: View {
    @Environment(\.palette) private var p
    let marks: [GoalMark]
    private let top = 18.0, height = 96.0

    private func y(_ value: Double) -> Double { top + height * (10 - value) / 9 }

    var body: some View {
        let points = MarkChartLayout(marks).points
        GeometryReader { g in
            let w = g.size.width
            let at = points.map { CGPoint(x: $0.x * w, y: y(Double($0.value))) }
            ZStack(alignment: .topLeading) {
                ForEach([1.0, 5.5, 10], id: \.self) { v in
                    Path { $0.move(to: CGPoint(x: 0, y: y(v))); $0.addLine(to: CGPoint(x: w, y: y(v))) }
                        .stroke(p.separator, style: StrokeStyle(lineWidth: 1, dash: v == 1 ? [] : [3, 3]))
                }
                if let first = at.first, let last = at.last, at.count > 1 {
                    Path { area in
                        area.move(to: CGPoint(x: first.x, y: y(1)))
                        at.forEach { area.addLine(to: $0) }
                        area.addLine(to: CGPoint(x: last.x, y: y(1)))
                    }
                    .fill(p.accentSoft)
                    Path { $0.addLines(at) }.stroke(p.accent, style: StrokeStyle(lineWidth: 2, lineCap: .round, lineJoin: .round))
                }
                ForEach(Array(points.enumerated()), id: \.offset) { i, point in
                    let size = i == points.count - 1 ? 9.0 : 6.0
                    Circle().fill(p.accent).frame(width: size, height: size).position(at[i])
                    if let label = point.label {
                        Text("\(point.value)").font(.caption.weight(.semibold)).foregroundStyle(p.text).position(x: at[i].x, y: at[i].y - 12)
                        Text(label).font(.caption2).foregroundStyle(p.secondary).fixedSize()
                            .position(x: min(max(at[i].x, 18), w - 18), y: top + height + 12)
                    }
                }
            }
        }
        .frame(height: top + height + 22)
        .accessibilityElement()
        .accessibilityLabel("График самооценки")
        .accessibilityValue(marks.suffix(5).map { "\($0.at.map(Fmt.shortDay) ?? ""): \($0.value)" }.joined(separator: ", "))
    }
}
