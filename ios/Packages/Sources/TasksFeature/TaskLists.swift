import SwiftUI
import Core
import DesignSystem
import SharedViews

/// Куда добавить новое задание.
struct NewTask: Identifiable {
    let id = UUID()
    let clientId: String
    var sessionId: String?
    var goalId: String?
}

/// «Добавить задание». У клиента своё задание относится к последней проведённой сессии.
struct AddTaskButton: View {
    @Environment(Cabinet.self) private var cabinet
    let clientId: String
    var sessionId: String?
    var goalId: String?
    @State private var new: NewTask?

    var body: some View {
        Button { new = NewTask(clientId: clientId, sessionId: sessionId, goalId: goalId) } label: {
            ActionLabel(title: cabinet.account.role == .coach ? "Добавить задание" : "Добавить своё задание", icon: "plus")
        }
        .buttonStyle(.plain)
        .sheet(item: $new) { NewTaskSheet(clientId: $0.clientId, sessionId: $0.sessionId, goalId: $0.goalId) }
    }
}

/// «Добавить», «Все задания», «Архив целей», «Недавно удалённые». Пустых строк нет.
struct TaskLinks: View {
    @Environment(Cabinet.self) private var cabinet
    let clientId: String
    var showsAll = true
    var showsArchive = false

    var body: some View {
        let all = cabinet.snapshot.tasks(of: clientId).count
        let trash = cabinet.rules.trash(of: clientId).count, archive = cabinet.rules.archivedGoals(of: clientId).count
        Card(padding: 14) {
            VStack(spacing: 0) {
                AddTaskButton(clientId: clientId)
                if showsAll && all > 0 { link("Все задания", "checklist", all, .allTasks(clientId: clientId)) }
                if showsArchive && archive > 0 { link("Архив целей", "archivebox", archive, .goalArchive(clientId: clientId)) }
                if trash > 0 { link("Недавно удалённые", "trash", trash, .trash(clientId: clientId)) }
            }
        }
    }

    @ViewBuilder private func link(_ title: String, _ icon: String, _ count: Int, _ route: WorkRoute) -> some View {
        RowDivider(inset: 36)
        NavigationLink(value: route) { ActionLabel(title: title, icon: icon, value: "\(count)", chevron: true) }.buttonStyle(.plain)
    }
}

/// Карточка с заданиями и полосой выполнения внизу.
struct TasksCard: View {
    let tasks: [TaskItem]
    var title: String?
    var progress: Rules.Progress?
    var showsGoal = true
    var showsSession = false
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p

    var body: some View {
        let rules = cabinet.rules
        Card(padding: 14) {
            VStack(alignment: .leading, spacing: 0) {
                if let title { Text(title).font(.footnote.weight(.semibold)).foregroundStyle(p.secondary).padding(.bottom, 2) }
                ForEach(Array(tasks.enumerated()), id: \.element.id) { i, t in
                    if i > 0 { RowDivider(inset: 36) }
                    TaskRow(t, showsSession: showsSession, showsGoal: showsGoal, showsSteps: rules.isOpen(t))
                }
                if let progress {
                    RowDivider()
                    ProgressSummary(progress)
                }
            }
        }
    }
}

/// «Задания» в карточке клиента: открытые по сессиям, недавно выполненные и ссылки.
public struct CurrentTasks: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    let clientId: String
    public init(clientId: String) { self.clientId = clientId }

    public var body: some View {
        let rules = cabinet.rules
        let all = cabinet.snapshot.tasks(of: clientId)
        let open = all.filter(rules.isOpen), done = rules.recentlyDone(of: clientId)
        SectionHeader("Задания")
        if open.isEmpty {
            Card { Text(all.isEmpty ? "Заданий пока нет" : "Все задания выполнены").foregroundStyle(p.secondary) }
        }
        ForEach(rules.bySession(open)) { g in
            TasksCard(tasks: g.tasks, title: g.title, progress: rules.progress(of: clientId, session: g.id))
        }
        if !done.isEmpty { TasksCard(tasks: done, title: "Недавно выполненные", showsSession: true) }
        TaskLinks(clientId: clientId)
    }
}

/// «Задания после сессии» на экране прошедшей сессии.
public struct SessionTasks: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    let session: Session
    public init(_ session: Session) { self.session = session }

    public var body: some View {
        let progress = cabinet.rules.progress(of: session.clientId, session: session.id)
        let tasks = cabinet.rules.tasks(of: session.clientId, session: session.id)
        SectionHeader("Задания после сессии" + (tasks.isEmpty ? "" : " · \(progress.done) из \(progress.all)"))
        if tasks.isEmpty {
            Card { Text("Заданий после этой сессии нет").foregroundStyle(p.secondary) }
        } else {
            TasksCard(tasks: tasks, progress: progress)
        }
        Card(padding: 14) { AddTaskButton(clientId: session.clientId, sessionId: session.id) }
    }
}

/// «Все задания»: по сессиям, сначала открытые по сроку, потом выполненные.
struct AllTasksScreen: View {
    @Environment(Cabinet.self) private var cabinet
    let clientId: String

    var body: some View {
        let rules = cabinet.rules
        let groups = rules.bySession(cabinet.snapshot.tasks(of: clientId))
        Screen {
            TaskLinks(clientId: clientId, showsAll: false).padding(.top, 8)
            if groups.isEmpty { Card { EmptyState(icon: "checklist", title: "Заданий пока нет") } }
            ForEach(groups) { g in
                let progress = rules.progress(of: clientId, session: g.id)
                SectionHeader("\(g.title) · \(progress.done) из \(progress.all)")
                TasksCard(tasks: rules.ordered(g.tasks), progress: progress)
            }
        }
        .keepsTicked()
        .navigationTitle("Все задания")
        .inlineNavigationTitle()
    }
}

/// «Недавно удалённые»: 30 дней можно вернуть.
struct TrashScreen: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    let clientId: String

    var body: some View {
        let rules = cabinet.rules
        let tasks = rules.trash(of: clientId)
        Screen {
            if tasks.isEmpty {
                Card { EmptyState(icon: "trash", title: "Здесь пусто", text: "Удалённые задания будут лежать здесь \(Rules.trashDays) дней") }.padding(.top, 8)
            } else {
                RowsCard(tasks) { t in
                    let left = rules.trashDaysLeft(t)
                    HStack(spacing: 12) {
                        VStack(alignment: .leading, spacing: 3) {
                            Text(t.title)
                            Text((t.deletedAt.map { $0 == .distantPast ? "" : "Удалено \(Fmt.stamp($0)) · " } ?? "")
                                 + "ещё \(left) \(Fmt.plural(left, "день", "дня", "дней"))")
                                .font(.footnote).foregroundStyle(p.secondary)
                        }
                        .frame(maxWidth: .infinity, alignment: .leading)
                        Button("Вернуть") { cabinet.restore(t) }.buttonStyle(.miniPrimary).frame(width: 96)
                    }
                    .padding(.vertical, 10)
                }
                .padding(.top, 8)
                Hint("Удалённые задания хранятся \(Rules.trashDays) дней, потом исчезают насовсем. Задание вернётся с галочкой и комментариями.")
            }
        }
        .navigationTitle("Недавно удалённые")
        .inlineNavigationTitle()
    }
}
