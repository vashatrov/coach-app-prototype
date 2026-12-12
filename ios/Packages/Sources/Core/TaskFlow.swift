import Foundation

/// Поздравление с конфетти.
public struct Celebration: Identifiable, Equatable, Sendable {
    public let id = UUID()
    public let title: String
    public let text: String
}

/// Искры у одной галочки.
public struct Sparks: Identifiable, Equatable, Sendable {
    public let id = UUID()
    public let targetId: String
}

public struct GoalRef: Identifiable, Hashable, Sendable {
    public let id: String
}

/// Действия с заданиями и целями. Каждый раз берут запись заново из кабинета:
/// другая сторона могла поменять её, пока экран открыт.
public extension Cabinet {
    private var role: Role { account.role }

    private func edit(_ id: String, notice: String? = nil, _ change: (inout TaskItem) -> Void) {
        guard var t = snapshot.task(id) else { return }
        let old = t
        change(&t)
        if t != old { perform(t.change, notice: notice) }
    }

    private func editGoal(_ id: String, notice: String? = nil, _ change: (inout Goal) -> Void) {
        guard var g = snapshot.goal(id) else { return }
        let old = g
        change(&g)
        if g != old { perform(g.change, notice: notice) }
    }

    private func spark(_ targetId: String) {
        let new = Sparks(targetId: targetId)
        sparks = new
        Task { [weak self] in
            try? await Task.sleep(for: .seconds(1))
            if self?.sparks == new { self?.sparks = nil }
        }
    }

    /// Сменили экран: отмеченные задания можно убрать из открытых.
    func forgetKept() {
        if !keep.isEmpty { keep = [:] }
    }

    // MARK: задание

    func addTask(_ title: String, clientId: String, sessionId: String?, goalId: String?, deadline: String?) {
        let title = String(title.trimmingCharacters(in: .whitespacesAndNewlines).prefix(Rules.taskTitleLimit))
        guard !title.isEmpty else { return }
        perform(TaskItem(title: title, clientId: clientId, by: role, sessionId: sessionId, goalId: goalId, deadline: deadline).change,
                notice: "Задание добавлено")
    }

    func setDone(_ id: String, _ value: Bool) {
        guard var t = snapshot.task(id), t.done != value else { return }
        hold(t)
        t.setDone(value, by: role)
        let completion = value ? rules.completion(after: t) : nil
        perform(t.change)
        if value { spark(id) }
        celebrate(completion)
    }

    func addStep(_ text: String, to id: String) {
        let text = text.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !text.isEmpty else { return }
        changeSteps(id) { t, role in
            t.addStep(text, by: role)
            return false
        }
    }
    func toggleStep(_ stepId: String, of id: String) { changeSteps(id) { $0.toggleStep(stepId, by: $1) } }
    func removeStep(_ stepId: String, of id: String) { changeSteps(id) { $0.removeStep(stepId, by: $1) } }

    private func changeSteps(_ id: String, _ change: (inout TaskItem, Role) -> Bool) {
        guard var t = snapshot.task(id) else { return }
        let before = t
        let finished = change(&t, role)
        if t.done != before.done { hold(before) }
        let completion = finished ? rules.completion(after: t) : nil
        let party = celebrate(completion)
        perform(t.change, notice: finished && !party ? "🎉 Все шаги готовы, задание выполнено" : nil)
        if finished { spark(id) }
    }

    private func hold(_ t: TaskItem) {
        if keep[t.id] == nil { keep[t.id] = !t.done }
    }

    /// `true`: поздравление покажется, отдельное уведомление не нужно.
    @discardableResult private func celebrate(_ c: Rules.Completion?) -> Bool {
        guard let c, markCelebrated(c) else { return false }
        celebrate(c.title, c.text, after: 0.55)
        return true
    }

    private func celebrate(_ title: String, _ text: String, after delay: Double) {
        Task { [weak self] in
            try? await Task.sleep(for: .seconds(delay))
            self?.celebration = Celebration(title: title, text: text)
        }
    }

    func setTitle(_ id: String, _ title: String) {
        let title = String(title.trimmingCharacters(in: .whitespacesAndNewlines).prefix(Rules.taskTitleLimit))
        if !title.isEmpty { edit(id) { $0.title = title } }
    }
    func setSession(_ id: String, _ sessionId: String?) { edit(id) { $0.sessionId = sessionId } }
    func setGoal(_ id: String, _ goalId: String?) { edit(id) { $0.goalId = goalId } }
    func setDeadline(_ id: String, _ key: String?) { edit(id) { $0.deadline = key } }

    /// Комментарий своей стороны.
    func setComment(_ id: String, _ text: String) {
        edit(id) { if role == .coach { $0.coachComment = text } else { $0.comment = String(text.prefix(Rules.textLimit)) } }
    }

    func react(_ id: String, _ emoji: String) { edit(id) { $0.toggleReaction(emoji) } }

    /// Быстрая реакция коуча в списке: поставить 🎉 или убрать все.
    func cheer(_ id: String) {
        guard let t = snapshot.task(id) else { return }
        edit(id) { $0.reactions = t.reactions.isEmpty ? ["🎉"] : [] }
        if t.reactions.isEmpty { spark("cheer-" + id) }
    }

    func delete(_ t: TaskItem) {
        guard var t = snapshot.task(t.id) else { return }
        let back = t.change
        t.deletedAt = Date()
        perform(t.change)
        notice = Notice("Задание удалено", undo: [back], undoTitle: "Вернуть")
    }

    func restore(_ t: TaskItem) {
        guard var t = snapshot.trash.first(where: { $0.id == t.id }) else { return }
        t.deletedAt = nil
        perform(t.change, notice: "Задание восстановлено")
    }

    // MARK: цель

    func addGoal(_ title: String, clientId: String, deadline: String?) {
        let title = String(title.trimmingCharacters(in: .whitespacesAndNewlines).prefix(Rules.goalTitleLimit))
        guard !title.isEmpty else { return }
        let active = rules.activeGoals(of: clientId) + 1
        perform(Goal(title: title, clientId: clientId, deadline: deadline).change,
                notice: "Цель добавлена" + (active > Rules.goalsAtOnce ? ". В работе уже \(active) \(Fmt.plural(active, "цель", "цели", "целей"))" : ""))
    }

    func setGoalDone(_ id: String, _ value: Bool) {
        guard let g = snapshot.goal(id), (g.status == .done) != value else { return }
        guard value else {
            editGoal(id, notice: "Цель снова в работе") { $0.setStatus(.active, by: role) }
            return
        }
        editGoal(id) { $0.setStatus(.done, by: role) }
        spark(id)
        if role == .client {
            reflecting = GoalRef(id: id)
        } else {
            notice = Notice("Цель достигнута. Клиент увидит это у себя")
            celebrate("Цель достигнута!", "«\(g.title)»", after: 0.3)
        }
    }

    func setGoalPaused(_ id: String, _ value: Bool) {
        editGoal(id) { $0.setStatus(value ? .paused : .active, by: role) }
        guard let g = snapshot.goal(id) else { return }
        let active = rules.activeGoals(of: g.clientId)
        if !value && active > Rules.goalsAtOnce {
            notice = Notice("В работе уже \(active) \(Fmt.plural(active, "цель", "цели", "целей")). Лучше не больше трёх", isError: true)
        } else {
            notice = Notice(value ? "Цель отложена" : "Цель снова в работе")
        }
    }

    func setGoalTitle(_ id: String, _ title: String) {
        let title = String(title.trimmingCharacters(in: .whitespacesAndNewlines).prefix(Rules.goalTitleLimit))
        if !title.isEmpty { editGoal(id) { $0.title = title } }
    }
    func setGoalDeadline(_ id: String, _ key: String?) { editGoal(id) { $0.deadline = key } }
    func setSummary(_ id: String, _ text: String, notice: String? = nil) { editGoal(id, notice: notice) { $0.setSummary(text) } }

    func addMark(_ id: String, _ value: Int) {
        guard let g = snapshot.goal(id) else { return }
        let last = rules.lastPast(of: g.clientId)?.id
        editGoal(id, notice: "Оценка записана: \(value) из 10") { $0.addMark(value, sessionId: last, by: role) }
    }

    /// Клиент убирает цель из списков. Насовсем удалить её может только коуч.
    func archiveGoal(_ id: String) {
        guard var g = snapshot.goal(id), !g.isArchived else { return }
        let now = Date()
        g.setArchived(true, by: role, now: now)
        perform(g.change)
        var back = g
        // Сервер примет возврат, только если он позже архива.
        back.setArchived(false, by: role, now: now.addingTimeInterval(1))
        notice = Notice("Цель в архиве", undo: [back.change], undoTitle: "Вернуть")
    }

    func unarchiveGoal(_ id: String) { editGoal(id, notice: "Цель снова в списке") { $0.setArchived(false, by: role) } }

    func deleteGoal(_ id: String) {
        guard let g = snapshot.goal(id) else { return }
        perform(Action.delete(g, in: snapshot), notice: "Цель удалена")
    }

    // MARK: фото

    /// `bytes`: выбранный файл. false, если открыть его не получилось.
    func addPhoto(_ bytes: Data, to id: String) async {
        let ready = await Task.detached(priority: .userInitiated) { PhotoData.prepare(bytes) }.value
        guard let ready else {
            notice = Notice("Не получилось открыть фото", isError: true)
            return
        }
        guard let t = snapshot.task(id) else { return }
        perform(TaskPhoto.upload(ready.full, thumbnail: ready.thumbnail, to: t, by: role), notice: "Фото добавлено")
    }

    func delete(_ photo: TaskPhoto) {
        guard photo.by == role else { return }
        perform(.delete(id: photo.id), notice: "Фото удалено")
    }
}
