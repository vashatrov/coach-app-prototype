import SwiftUI
import Core
import DesignSystem
import SharedViews

/// Кружок-галочка. Искры, когда отметили именно здесь.
struct CheckButton: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    let done: Bool
    let label: String
    var id: String?
    var small = false
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            Image(systemName: done ? "checkmark.circle.fill" : "circle")
                .font(small ? .body : .title3)
                .foregroundStyle(done ? p.accent : p.tertiary)
                .contentTransition(.symbolEffect(.replace))
                .frame(width: 24, height: 24)
                .contentShape(Rectangle().inset(by: -10))
        }
        .buttonStyle(.plain)
        .sparks(id)
        .accessibilityLabel(label)
        .accessibilityAddTraits(done ? .isSelected : [])
    }
}

extension View {
    func sparks(_ id: String?) -> some View { modifier(SparksModifier(id: id)) }
}

private struct SparksModifier: ViewModifier {
    @Environment(Cabinet.self) private var cabinet
    let id: String?
    func body(content: Content) -> some View {
        content.overlay {
            if let s = cabinet.sparks, s.targetId == id {
                SparkBurst().id(s.id)
            }
        }
    }
}

struct NewTag: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    let id: String
    var body: some View {
        if cabinet.isNew(id) { Tag("Новое", color: p.accent) }
    }
}

/// Задание в списке: галочка, чьё оно, цель, срок, полоса шагов.
public struct TaskRow: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    let task: TaskItem
    let showsSession: Bool
    let showsGoal: Bool
    let showsSteps: Bool

    /// `showsSteps`: под заданием дерево шагов, их можно отмечать прямо в списке.
    public init(_ task: TaskItem, showsSession: Bool = false, showsGoal: Bool = true, showsSteps: Bool = false) {
        self.task = task
        self.showsSession = showsSession
        self.showsGoal = showsGoal
        self.showsSteps = showsSteps
    }

    private var isCoach: Bool { cabinet.account.role == .coach }

    private var details: String {
        var parts: [String] = []
        if showsSession { parts.append(cabinet.rules.sessionLabel(task.sessionId)) }
        let photos = cabinet.snapshot.photos(of: task.id).count
        if photos > 0 { parts.append("\(photos) фото") }
        if isCoach {
            if !task.comment.isEmpty { parts.append("«\(task.comment)»") }
            if !task.coachComment.isEmpty { parts.append("есть ваш комментарий") }
        } else {
            if !task.comment.isEmpty { parts.append("есть комментарий") }
            if !task.coachComment.isEmpty { parts.append("коуч ответил") }
            if task.done && task.doneBy == "coach" { parts.append("отметил коуч") }
            if task.done && !task.reactions.isEmpty { parts.append(task.reactions.joined() + " от коуча") }
        }
        return Fmt.capitalized(parts.joined(separator: " · "))
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            HStack(alignment: .top, spacing: 12) {
                CheckButton(done: task.done, label: task.done ? "Снять отметку: \(task.title)" : "Выполнено: \(task.title)", id: task.id) {
                    cabinet.setDone(task.id, !task.done)
                }
                NavigationLink(value: WorkRoute.task(task.id)) { content }.buttonStyle(.plain)
                if isCoach && task.done { cheer }
            }
            .padding(.vertical, 10)
            if showsSteps && !task.steps.isEmpty { StepTree(task: task).padding(.leading, 36).padding(.bottom, 10) }
        }
        .contextMenu {
            if cabinet.rules.isMine(task) {
                Button("Удалить задание", systemImage: "trash", role: .destructive) { cabinet.delete(task) }
            }
        }
    }

    private var content: some View {
        let fromClient = task.createdBy == .client
        return HStack(alignment: .top, spacing: 8) {
            VStack(alignment: .leading, spacing: 4) {
                Text(task.title)
                    .strikethrough(task.done, color: p.tertiary)
                    .foregroundStyle(task.done ? p.secondary : p.text)
                    .multilineTextAlignment(.leading)
                HStack(spacing: 6) {
                    Text(fromClient ? "от клиента" : "от коуча").foregroundStyle(fromClient ? p.client : p.coach)
                    if let d = cabinet.rules.deadline(task.deadline, done: task.done) {
                        Text("· " + d.text).foregroundStyle(d.overdue ? p.danger : p.secondary)
                    }
                    NewTag(id: task.id)
                }
                .font(.footnote.weight(.medium))
                if showsGoal, let g = cabinet.snapshot.goal(task.goalId) {
                    Text("Цель: \(g.title)").font(.footnote).foregroundStyle(p.secondary).multilineTextAlignment(.leading)
                }
                if !details.isEmpty {
                    Text(details).font(.footnote).foregroundStyle(p.secondary).multilineTextAlignment(.leading).lineLimit(3)
                }
                if !task.steps.isEmpty { PercentBar(task.stepsPercent) }
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            Image(systemName: "chevron.right").font(.footnote.weight(.semibold)).foregroundStyle(p.tertiary).padding(.top, 4)
        }
        .contentShape(Rectangle())
    }

    private var cheer: some View {
        let on = !task.reactions.isEmpty
        return Button { cabinet.cheer(task.id) } label: {
            Text(on ? task.reactions.joined() : "🎉")
                .font(.footnote)
                .grayscale(on ? 0 : 1)
                .opacity(on ? 1 : 0.5)
                .padding(.horizontal, 8)
                .frame(minHeight: 28)
                .background(on ? p.accentSoft : p.fill, in: Capsule())
        }
        .buttonStyle(.plain)
        .sparks("cheer-" + task.id)
        .accessibilityLabel(on ? "Убрать реакцию" : "Похвалить клиента")
    }
}

/// Полоса и проценты.
struct PercentBar: View {
    @Environment(\.palette) private var p
    let value: Int
    init(_ value: Int) { self.value = value }
    var body: some View {
        HStack(spacing: 8) {
            ThinProgress(Double(value) / 100, completes: true)
            Text("\(value)%").font(.caption).monospacedDigit().foregroundStyle(value == 100 ? p.success : p.secondary)
                .contentTransition(.numericText())
        }
        .animation(.easeOut(duration: 0.4), value: value)
    }
}

/// «Выполнено 2 из 3» под заданиями одной сессии или цели.
struct ProgressSummary: View {
    @Environment(\.palette) private var p
    let progress: Rules.Progress
    init(_ progress: Rules.Progress) { self.progress = progress }
    var body: some View {
        if progress.all > 0 {
            VStack(alignment: .leading, spacing: 6) {
                Text(progress.isFull ? "Все задания выполнены" : "Выполнено \(progress.done) из \(progress.all)")
                    .font(.footnote.weight(.medium))
                    .foregroundStyle(progress.isFull ? p.success : p.secondary)
                PercentBar(progress.percent)
            }
            .padding(.vertical, 10)
        }
    }
}

/// Шаги под заданием. Если их больше четырёх, сначала видны три невыполненных.
struct StepTree: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    let task: TaskItem
    @State private var expanded = false

    var body: some View {
        let preview = task.stepsPreview()
        let shown = expanded ? task.steps : preview
        VStack(alignment: .leading, spacing: 10) {
            Text("Шаги · \(task.stepsDone) из \(task.steps.count)").font(.footnote.weight(.semibold)).foregroundStyle(p.secondary)
            ForEach(shown) { StepLine(step: $0, taskId: task.id) }
            if preview.count < task.steps.count {
                Button(expanded ? "Свернуть шаги" : "Показать все шаги (\(task.steps.count))") {
                    withAnimation(.easeOut(duration: 0.2)) { expanded.toggle() }
                }
                .font(.footnote.weight(.medium))
                .foregroundStyle(p.accent)
                .buttonStyle(.plain)
                .frame(minHeight: 28)
            }
        }
        .padding(.leading, 12)
        .overlay(alignment: .leading) { Rectangle().fill(p.separator).frame(width: 1) }
    }
}

struct StepLine: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    let step: TaskStep
    let taskId: String
    var body: some View {
        HStack(alignment: .top, spacing: 10) {
            CheckButton(done: step.done, label: "Шаг: \(step.text)", small: true) { cabinet.toggleStep(step.id, of: taskId) }
            Text(step.text)
                .font(.subheadline)
                .strikethrough(step.done, color: p.tertiary)
                .foregroundStyle(step.done ? p.secondary : p.text)
                .padding(.top, 2)
                .frame(maxWidth: .infinity, alignment: .leading)
        }
    }
}

/// Строка-действие внутри карточки: «Добавить задание», «Все задания 12».
struct ActionLabel: View {
    @Environment(\.palette) private var p
    let title: String
    let icon: String
    var value = ""
    var chevron = false
    var body: some View {
        HStack(spacing: 12) {
            Image(systemName: icon).frame(width: 24)
            Text(title)
            Spacer(minLength: 8)
            Text(value).foregroundStyle(p.secondary)
            if chevron { Image(systemName: "chevron.right").font(.footnote.weight(.semibold)).foregroundStyle(p.tertiary) }
        }
        .foregroundStyle(p.accent)
        .frame(minHeight: 46)
        .contentShape(Rectangle())
    }
}
