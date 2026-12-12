import Foundation

// Правила заданий и больших целей (раздел «сессии ↔ задания ↔ цели» в app.js).

public func percent(_ part: Int, of all: Int) -> Int {
    all > 0 ? Int((Double(part) * 100 / Double(all)).rounded()) : 0
}

public extension TaskItem {
    var stepsPercent: Int { percent(stepsDone, of: steps.count) }

    /// Первые шаги для списка: до трёх невыполненных, а если все готовы, то первые три.
    func stepsPreview(limit: Int = 3) -> [TaskStep] {
        guard steps.count > limit + 1 else { return steps }
        let open = steps.filter { !$0.done }
        return Array((open.isEmpty ? steps : open).prefix(limit))
    }
}

public extension Rules {
    static let taskTitleLimit = 300
    static let goalTitleLimit = 200
    static let stepLimit = 200
    static let summaryLimit = 2000
    static let trashDays = 30
    /// Столько целей в работе одновременно ещё не мешают друг другу.
    static let goalsAtOnce = 3

    struct TaskGroup: Identifiable, Sendable {
        /// id сессии, пусто для «до первой сессии».
        public let id: String
        public let title: String
        public let tasks: [TaskItem]
    }

    struct Progress: Equatable, Sendable {
        public let done: Int
        public let all: Int
        public var percent: Int { Core.percent(done, of: all) }
        public var isFull: Bool { all > 0 && done == all }
        public init(_ tasks: [TaskItem]) {
            done = tasks.filter(\.done).count
            all = tasks.count
        }
    }

    // MARK: задания и сессии

    /// Последняя сессия, которая закончилась не позже этого момента.
    func session(of clientId: String, before moment: Date) -> Session? {
        past(of: clientId).last { $0.end <= moment }
    }

    /// id сессии задания; пусто, если её нет или она удалена.
    func sessionKey(_ t: TaskItem) -> String { space.session(t.sessionId)?.id ?? "" }

    func tasks(of clientId: String, session key: String) -> [TaskItem] {
        space.tasks(of: clientId).filter { sessionKey($0) == key }
    }

    func progress(of clientId: String, session key: String) -> Progress { Progress(tasks(of: clientId, session: key)) }

    /// Показывать среди открытых. Задание, которое отметили на этом экране, остаётся на месте.
    func isOpen(_ t: TaskItem) -> Bool { keep[t.id] ?? !t.done }

    /// Открытые задания и всё, что задано после последней сессии.
    func currentTasks(of clientId: String) -> [TaskItem] {
        let last = lastPast(of: clientId)
        return space.tasks(of: clientId).filter { !$0.done || last == nil || $0.sessionId == last?.id }
    }

    /// Сначала с ближайшим сроком, без срока в конце.
    func byDeadline(_ tasks: [TaskItem]) -> [TaskItem] {
        tasks.sorted { ($0.deadline ?? "9999", $0.order) < ($1.deadline ?? "9999", $1.order) }
    }

    /// Последние выполненные сверху.
    func byCompletion(_ tasks: [TaskItem]) -> [TaskItem] {
        tasks.sorted { ($0.doneAt ?? .distantPast, $0.order) > ($1.doneAt ?? .distantPast, $1.order) }
    }

    /// Сначала открытые по сроку, потом выполненные.
    func ordered(_ tasks: [TaskItem]) -> [TaskItem] {
        byDeadline(tasks.filter(isOpen)) + byCompletion(tasks.filter { !isOpen($0) })
    }

    func openTasks(of clientId: String) -> [TaskItem] { byDeadline(space.tasks(of: clientId).filter(isOpen)) }

    func recentlyDone(of clientId: String, limit: Int = 3) -> [TaskItem] {
        Array(byCompletion(space.tasks(of: clientId).filter { !isOpen($0) }).prefix(limit))
    }

    /// Группы заданий «после сессии …», новые сверху. Порядок внутри группы не меняется.
    func bySession(_ tasks: [TaskItem]) -> [TaskGroup] {
        let groups = Dictionary(grouping: tasks, by: sessionKey)
        func date(_ id: String) -> Date { space.session(id)?.date ?? .distantPast }
        return groups.keys.sorted { date($0) > date($1) }.map {
            TaskGroup(id: $0, title: Fmt.capitalized(sessionLabel($0)), tasks: groups[$0] ?? [])
        }
    }

    func sessionLabel(_ sessionId: String?) -> String {
        space.session(sessionId).map { "после сессии \(Fmt.shortDay($0.date))" } ?? "до первой сессии"
    }

    /// Автор задания может менять название и удалить его.
    func isMine(_ t: TaskItem) -> Bool { t.createdBy == space.role }
    /// Сессию, цель и срок меняет коуч, а клиент только у своих заданий.
    func canEdit(_ t: TaskItem) -> Bool { space.role == .coach || t.createdBy == .client }

    // MARK: корзина

    /// Удалённые этой стороной задания, последние сверху.
    func trash(of clientId: String) -> [TaskItem] {
        space.trash.filter { $0.clientId == clientId && isMine($0) }
            .sorted { ($0.deletedAt ?? .distantPast) > ($1.deletedAt ?? .distantPast) }
    }

    func trashDaysLeft(_ t: TaskItem) -> Int {
        max(1, Self.trashDays - Int(now.timeIntervalSince(t.deletedAt ?? now) / 86400))
    }

    /// Свои задания, которые пролежали в корзине 30 дней: их пора удалить совсем.
    func expiredTrash() -> [TaskItem] {
        let limit = now.addingTimeInterval(-Double(Self.trashDays) * 86400)
        // `.distantPast` значит, что дату удаления прочитать не удалось: такие не трогаем.
        return space.trash.filter { isMine($0) && ($0.deletedAt ?? now) < limit && $0.deletedAt != .distantPast }
    }

    // MARK: большие цели

    /// Цели без архива: в работе, отложенные, достигнутые.
    func goals(of clientId: String, including extra: String? = nil) -> [Goal] {
        let rank: [GoalStatus: Int] = [.active: 0, .paused: 1, .done: 2]
        return space.goals(of: clientId).filter { !$0.isArchived || $0.id == extra }
            .sorted { (rank[$0.status] ?? 0, $0.order) < (rank[$1.status] ?? 0, $1.order) }
    }

    func archivedGoals(of clientId: String) -> [Goal] {
        space.goals(of: clientId).filter(\.isArchived).sorted { ($0.archivedAt ?? .distantPast) > ($1.archivedAt ?? .distantPast) }
    }

    func activeGoals(of clientId: String) -> Int { goals(of: clientId).filter { $0.status == .active }.count }

    /// Цели, к которым можно привязать задание.
    func goalChoices(for clientId: String, current: String? = nil) -> [Goal] {
        goals(of: clientId, including: current).filter { $0.status != .done || $0.id == current }
    }

    func tasks(of goal: Goal) -> [TaskItem] { space.tasks(of: goal.clientId).filter { $0.goalId == goal.id } }

    /// Без большой цели, в том числе от целей из архива.
    func tasksWithoutGoal(of clientId: String) -> [TaskItem] {
        space.tasks(of: clientId).filter { space.goal($0.goalId)?.isArchived ?? true }
    }

    /// Задания под целью: три открытых, остальное по кнопке.
    struct Tree: Equatable, Sendable {
        public let shown: [TaskItem]
        /// «ещё 2» или «ещё 2 выполненных»; nil, если показано всё.
        public let more: String?
        public let canCollapse: Bool
    }

    func tree(_ tasks: [TaskItem], expanded: Bool, limit: Int = 3) -> Tree {
        let open = byDeadline(tasks.filter(isOpen))
        // Отмеченные в этом просмотре остаются на месте, но не занимают места открытых.
        var left = limit
        let short = open.filter { t in
            if t.done { return true }
            left -= 1
            return left >= 0
        }
        let shown = expanded ? ordered(tasks) : short
        let rest = tasks.count - shown.count
        let onlyDone = open.count == short.count
        return Tree(shown: shown,
                    more: rest > 0 ? "ещё \(rest)" + (onlyDone ? " " + Fmt.plural(rest, "выполненное", "выполненных", "выполненных") : "") : nil,
                    canCollapse: expanded && tasks.count > limit)
    }

    // MARK: поздравление

    struct Completion: Equatable, Sendable {
        /// «роль:клиент:сессия».
        public let key: String
        public let signature: String
        public let title: String
        public let text: String
    }

    /// Все задания той же сессии выполнены. `t` уже с новой отметкой.
    func completion(after t: TaskItem) -> Completion? {
        let key = sessionKey(t)
        let all = tasks(of: t.clientId, session: key).filter { $0.id != t.id } + [t]
        guard all.allSatisfy(\.done) else { return nil }
        let what = "все задания " + (space.session(key).map { "к сессии \(Fmt.shortDay($0.date))" } ?? "до первой сессии") + " выполнены!"
        let client = space.role == .client
        let count = all.count > 1 ? "Все \(all.count) \(Fmt.plural(all.count, "задание", "задания", "заданий")) готовы" : "Задание готово"
        return Completion(key: "\(space.role.rawValue):\(t.clientId):\(key)",
                          signature: all.map(\.id).sorted().joined(separator: ","),
                          title: client ? Fmt.capitalized(what) : "\(space.client(t.clientId)?.firstName ?? "Клиент"): \(what)",
                          text: client ? "\(count). Коуч увидит это в вашей карточке." : "Можно поздравить клиента реакцией под заданием.")
    }
}

/// График самооценки: точки по времени и подписи, которые не налезают друг на друга.
public struct MarkChartLayout: Equatable, Sendable {
    public struct Point: Equatable, Sendable {
        /// Доля ширины, 0…1.
        public let x: Double
        public let value: Int
        public let label: String?
    }
    public let points: [Point]

    public init(_ marks: [GoalMark]) {
        let dates = marks.map { $0.at ?? .distantPast }
        let start = dates.first ?? .distantPast
        let span = max((dates.last ?? start).timeIntervalSince(start), 0.001)
        let xs = dates.map { marks.count == 1 ? 50 : 6 + 88 * min(max($0.timeIntervalSince(start) / span, 0), 1) }
        var labelled: [Int] = [], last = -99.0
        for (i, x) in xs.enumerated() {
            let isLast = i == xs.count - 1
            if isLast, x - last < 16, !labelled.isEmpty { labelled.removeLast() }
            if x - last >= 16 || isLast {
                labelled.append(i)
                last = x
            }
        }
        points = marks.indices.map { i in
            Point(x: xs[i] / 100, value: marks[i].value, label: labelled.contains(i) ? Fmt.shortDay(dates[i]) : nil)
        }
    }
}
