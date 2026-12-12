import Foundation

// Как меняются задание и цель. Даты отметок обязательны: по ним сервер решает,
// чья правка новее (`ca_task_done`, `ca_task_steps`).

public extension TaskItem {
    /// Отметить или снять отметку. Дата нужна и при снятии.
    mutating func setDone(_ value: Bool, by role: Role, now: Date = Date()) {
        done = value
        doneAt = now
        doneBy = value ? role.rawValue : nil
    }

    /// Новый шаг снова открывает выполненное задание.
    mutating func addStep(_ text: String, by role: Role, now: Date = Date()) {
        steps.append(TaskStep(text: String(text.prefix(Rules.stepLimit)), by: role))
        stepsAt = now
        if done { setDone(false, by: role, now: now) }
    }

    /// true, если это был последний шаг и задание теперь выполнено.
    @discardableResult
    mutating func toggleStep(_ id: String, by role: Role, now: Date = Date()) -> Bool {
        guard let i = steps.firstIndex(where: { $0.id == id }) else { return false }
        steps[i].done.toggle()
        return stepsChanged(by: role, now: now, reopens: true)
    }

    @discardableResult
    mutating func removeStep(_ id: String, by role: Role, now: Date = Date()) -> Bool {
        steps.removeAll { $0.id == id }
        return stepsChanged(by: role, now: now, reopens: false)
    }

    private mutating func stepsChanged(by role: Role, now: Date, reopens: Bool) -> Bool {
        stepsAt = now
        let all = !steps.isEmpty && stepsDone == steps.count
        if all && !done {
            setDone(true, by: role, now: now)
            return true
        }
        if !all && done && reopens { setDone(false, by: role, now: now) }
        return false
    }

    static let cheers = ["🎉", "👏", "🔥", "💪", "❤️", "👍"]

    mutating func toggleReaction(_ emoji: String) {
        if reactions.contains(emoji) { reactions.removeAll { $0 == emoji } } else { reactions.append(emoji) }
    }
}

public extension Goal {
    mutating func setStatus(_ value: GoalStatus, by role: Role, now: Date = Date()) {
        status = value
        doneAt = value == .done ? now : nil
        statusAt = now
        statusBy = role.rawValue
    }

    /// Оценка дня: вторая за тот же день заменяет первую.
    mutating func addMark(_ value: Int, sessionId: String?, by role: Role, now: Date = Date(), calendar: Calendar = .current) {
        let mark = GoalMark(min(max(value, 1), 10), at: now, sessionId: sessionId, by: role)
        if let last = lastMark?.at, DayKey.of(last, calendar) == DayKey.of(now, calendar) { marks.removeLast() }
        marks.append(mark)
        marksAt = now
    }

    mutating func setSummary(_ text: String, now: Date = Date()) {
        summary = String(text.prefix(Rules.summaryLimit))
        summaryAt = now
    }

    mutating func setArchived(_ value: Bool, by role: Role, now: Date = Date()) {
        archivedAt = value ? now : nil
        archiveChangedAt = now
        archivedBy = role.rawValue
    }
}

public extension Action {
    /// Цель удаляет только коуч. Её задания остаются, только без цели.
    static func delete(_ g: Goal, in space: SpaceSnapshot) -> [Change] {
        (space.tasks + space.trash).filter { $0.goalId == g.id }.map {
            var t = $0
            t.goalId = nil
            return t.change
        } + [.delete(id: g.id)]
    }
}
