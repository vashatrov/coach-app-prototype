import Foundation

/// Отзыв, который клиент ещё пишет. Уходит коучу только по кнопке.
public struct ReviewDraft: Equatable, Sendable {
    public var stars: Int
    public var text: String
    public var publishable: Bool
    /// Правит уже отправленный отзыв.
    public let isEdit: Bool

    public init(stars: Int = 0, text: String = "", publishable: Bool = false, isEdit: Bool = false) {
        self.stars = stars
        self.text = text
        self.publishable = publishable
        self.isEdit = isEdit
    }
    public init(_ r: Feedback) {
        self.init(stars: r.stars ?? 0, text: r.text, publishable: r.publishable, isEdit: true)
    }
}

/// Действия с заметками, дневником, отзывами и анкетой. Запись каждый раз берём заново из кабинета:
/// другая сторона могла поменять её, пока экран открыт.
public extension Cabinet {
    private var isCoach: Bool { account.role == .coach }
    private func note(_ id: String) -> Note? { snapshot.notes.first { $0.id == id } }

    // MARK: заметки к сессии

    func saveNote(_ text: String, to sessionId: String, shared: Bool) {
        guard let s = snapshot.session(sessionId) else { return }
        perform(Action.saveNote(text, to: s, shared: shared, in: snapshot))
    }

    func shareNote(_ text: String, to sessionId: String) {
        guard let s = snapshot.session(sessionId), !text.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty else { return }
        let again = snapshot.note(.session(shared: true, by: account.role), session: sessionId)?.isShared == true
        perform(Action.share(text, to: s, in: snapshot), notice: again ? "Изменения отправлены" : "Заметка отправлена \(isCoach ? "клиенту" : "коучу")")
    }

    func revoke(note id: String) {
        guard let n = note(id), n.isShared else { return }
        perform(Action.revoke(n), notice: "Заметка отозвана")
    }

    /// Реакция на заметку другой стороны.
    func react(toNote id: String, _ emoji: String) {
        guard let n = note(id), n.isShared else { return }
        perform(n.reacting(emoji))
    }

    /// Реакция коуча на комментарий к записи.
    func react(toComment sessionId: String, _ emoji: String) {
        guard var s = snapshot.session(sessionId) else { return }
        s.commentReactions = s.commentReactions.toggling(emoji)
        perform(s.change)
    }

    // MARK: раздел «Заметки»

    /// Сохранить свою заметку. Пустую новую не создаём.
    func saveFree(_ n: Note) {
        let old = note(n.id)
        guard old != nil || !n.isEmpty, n != old else { return }
        var n = n
        if n.sessionId != nil, snapshot.session(n.sessionId) == nil { n.bind(to: nil) }
        let unshared = old?.isShared == true && !n.isShared
        n.at = Date()
        perform(n.change, notice: unshared ? "Заметка отвязана от сессии, коуч её больше не видит" : nil)
    }

    func shareFree(_ n: Note) {
        guard !n.isEmpty, snapshot.session(n.sessionId) != nil else { return }
        var n = n
        let again = n.isShared
        n.share()
        n.at = n.sentAt
        perform(n.change, notice: again ? "Изменения отправлены" : "Заметка отправлена коучу")
    }

    func deleteNote(_ id: String, notice: String? = "Заметка удалена") {
        if note(id) != nil { perform(.delete(id: id), notice: notice) }
    }

    // MARK: дневник клиента

    private func editDay(_ day: String, notice: String? = nil, _ change: (inout DiaryEntry) -> Void) {
        guard let me else { return }
        let old = snapshot.diary.first { $0.clientId == me.id && $0.day == day }
        var e = old ?? DiaryEntry(clientId: me.id, day: day)
        change(&e)
        guard e != (old ?? DiaryEntry(clientId: me.id, day: day)) else { return }
        e.at = Date()
        perform(e.change, notice: notice)
    }

    /// Повторное нажатие на то же настроение снимает отметку.
    func setMood(_ mood: Int, day: String) { editDay(day) { $0.mood = $0.mood == mood ? nil : mood } }
    func setDiary(_ text: String, day: String) { editDay(day) { $0.text = String(text.prefix(Rules.diaryLimit)) } }
    func setDiaryShared(_ shared: Bool, day: String) {
        editDay(day, notice: shared ? "Коуч увидит эту запись" : "Запись снова только ваша") { $0.shared = shared }
    }
    func deleteDiary(_ day: String) {
        guard let me, let e = snapshot.diary.first(where: { $0.clientId == me.id && $0.day == day }) else { return }
        perform(.delete(id: e.id))
        notice = Notice("Запись удалена", undo: [e.change], undoTitle: "Вернуть")
    }

    // MARK: отзывы

    /// Просит коуч: без просьбы сервер новый отзыв не примет.
    func askReview(_ clientId: String) {
        guard isCoach, var c = snapshot.client(clientId) else { return }
        c.reviewRequestedAt = Date()
        perform(c.change, notice: snapshot.review(of: clientId) != nil ? "Просьба обновить отзыв отправлена"
                : "Запрос отправлен. \(c.firstName) увидит его на главной")
    }

    func cancelReviewRequest(_ clientId: String) {
        guard isCoach, var c = snapshot.client(clientId) else { return }
        c.reviewRequestedAt = nil
        perform(c.change, notice: "Запрос отзыва отменён")
    }

    func postponeReview() {
        guard let asked = me?.reviewRequestedAt else { return }
        hide(rules.reviewKey(asked))
        notice = Notice("Оставить отзыв можно на вкладке «Коуч»")
    }

    /// true, если отзыв ушёл.
    @discardableResult func sendReview(_ d: ReviewDraft, now: Date = Date()) -> Bool {
        guard let me else { return false }
        guard (1...5).contains(d.stars) else {
            notice = Notice("Поставьте оценку от 1 до 5", isError: true)
            return false
        }
        let old = snapshot.review(of: me.id)
        var r = old ?? Feedback(clientId: me.id)
        r.stars = d.stars
        r.text = String(d.text.trimmingCharacters(in: .whitespacesAndNewlines).prefix(Rules.reviewLimit))
        r.publishable = d.publishable
        // Время ставит сервер; до его ответа просьба на главной уже должна пропасть.
        r.raw = r.raw.setting(["at": .string(DateParse.string(now))])
        perform(r.change, notice: old != nil ? "Отзыв изменён" : "Спасибо! Коуч увидит ваш отзыв")
        return true
    }

    func deleteReview() {
        guard let me, let r = snapshot.review(of: me.id) else { return }
        perform(.delete(id: r.id), notice: "Отзыв удалён")
    }

    // MARK: анкета и данные клиента

    func saveAnswers(_ answers: [String: String], send: Bool = false) {
        guard let me else { return }
        let old = snapshot.intake(of: me.id)
        var i = old ?? Intake(clientId: me.id)
        i.answers.merge(answers) { $1 }
        if send { i.sent = true }
        guard send || i != (old ?? Intake(clientId: me.id)) else { return }
        perform(i.change, notice: !send ? nil : old?.sent == true ? "Ответы сохранены" : "Анкета отправлена коучу")
    }

    private func editProfile(notice text: String? = nil, _ change: (inout CoachProfile) -> Void) {
        guard isCoach, snapshot.isLoaded else { return }
        var p = snapshot.profile
        let old = p
        change(&p)
        guard p != old else { return }
        perform(p.change)
        if let text { notice = Notice(text, undo: [old.change], undoTitle: "Вернуть") }
    }

    func setIntake(on: Bool) {
        editProfile {
            $0.intakeOn = on
            if on && $0.questions.isEmpty { $0.questions = NewCabinet.defaultQuestions }
        }
    }
    func addQuestion(_ text: String) {
        let text = text.trimmingCharacters(in: .whitespacesAndNewlines)
        if !text.isEmpty { editProfile { $0.questions.append(.init(id: "q" + NewId.make(), text: text)) } }
    }
    func removeQuestion(_ id: String) { editProfile(notice: "Вопрос удалён") { $0.questions.removeAll { $0.id == id } } }
    func resetQuestions() { editProfile(notice: "Вопросы по умолчанию") { $0.questions = NewCabinet.defaultQuestions } }

    func rename(_ clientId: String, _ name: String) {
        let name = String(name.trimmingCharacters(in: .whitespacesAndNewlines).prefix(100))
        guard isCoach, var c = snapshot.client(clientId), !name.isEmpty, c.name != name else { return }
        c.name = name
        perform(c.change)
    }

    func saveAbout(_ text: String, of clientId: String) {
        guard snapshot.client(clientId) != nil else { return }
        perform(Action.saveAbout(text, of: clientId, in: snapshot))
    }
}
