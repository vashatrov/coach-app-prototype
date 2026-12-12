import Foundation

// Запись, перенос, отмена и заметки к сессии: правила из app.js (пакет 17 «Запись, отмена и перенос»).

public extension Rules {
    static let textLimit = 500
    static let reasonLimit = 300
    /// На сколько дней вперёд клиент видит свободное время.
    static let bookingDays = 21

    /// Длительности, из которых выбирает клиент: обычная и те, на которые есть цены.
    var bookingDurations: [Int] {
        Set([space.profile.duration] + space.profile.tariffs.map(\.duration)).sorted()
    }

    /// Цена разовой сессии ровно такой длительности.
    func singlePrice(_ duration: Int) -> Double {
        space.profile.tariffs.first { $0.count == 1 && $0.duration == duration }?.price ?? 0
    }

    /// Дни на три недели вперёд и свободные начала в каждом.
    func bookingCalendar(duration: Int, skip: String? = nil) -> [(key: String, starts: [Int])] {
        let today = DayKey.of(now, calendar)
        return (0..<Self.bookingDays).map { i in
            let key = DayKey.adding(i, to: today, calendar)
            return (key, freeStarts(on: key, duration: duration, skip: skip))
        }
    }

    /// Клиент может перенести или отменить: сессия впереди и ответ не за ним.
    func canChange(_ s: Session) -> Bool {
        s.date > now && (s.status == .confirmed || (s.status == .pending && !s.waitsClient))
    }

    /// Что будет, если перенести или отменить сейчас.
    func changeRule(_ s: Session) -> (text: String, isLate: Bool) {
        if s.status == .pending { return ("Коуч ещё не подтвердил время, поэтому перенос и отмена ничего не стоят.", false) }
        if isLate(s) {
            return ("До сессии меньше 24 часов. Перенос или отмена будут поздними: коуч увидит пометку, и по его правилам сессия может считаться проведённой.", true)
        }
        return ("Бесплатно перенести или отменить можно до \(Fmt.stamp(s.date.addingTimeInterval(-Self.day))). Позже перенос и отмена считаются поздними.", false)
    }
}

// MARK: коуч

public extension Action {
    /// Что коуч ввёл в форме записи.
    struct SessionDraft: Equatable, Sendable {
        public var date: Date
        public var duration: Int
        public var online: Bool
        /// «Уже договорились»: время сразу подтверждено, иначе его подтвердит клиент.
        public var agreed: Bool
        public var preparation: String

        public init(date: Date, duration: Int, online: Bool = true, agreed: Bool = true, preparation: String = "") {
            self.date = date
            self.duration = duration
            self.online = online
            self.agreed = agreed
            self.preparation = preparation
        }
        var end: Date { date.addingTimeInterval(TimeInterval(duration * 60)) }
        public func isPast(_ now: Date) -> Bool { end <= now }
    }

    private static func checkNotRunning(_ d: SessionDraft, _ now: Date) throws {
        if !d.isPast(now) && d.date <= now { throw Invalid("Эта сессия уже идёт. Укажите время позже или раньше") }
    }

    static func book(_ d: SessionDraft, clientId: String, now: Date, id: String = NewId.make()) throws -> Change {
        try checkNotRunning(d, now)
        let sure = d.agreed || d.isPast(now)
        var s = Session(id: id, clientId: clientId, date: d.date, duration: d.duration, status: sure ? .confirmed : .pending,
                        waitingFor: sure ? .coach : .client, online: d.online, createdBy: .coach)
        s.preparation = String(d.preparation.trimmingCharacters(in: .whitespacesAndNewlines).prefix(Rules.textLimit))
        return s.change
    }

    /// Перенос будущей сессии коучем. Если не договорились заранее, новое время подтверждает клиент.
    static func reschedule(_ s: Session, _ d: SessionDraft, now: Date) throws -> Change {
        if d.date <= now { throw Invalid("Это время уже прошло") }
        var s = s
        if s.date != d.date {
            s.movedFrom = s.date
            s.visit = nil
            s.late = false
        }
        s.date = d.date
        s.duration = d.duration
        s.online = d.online
        s.status = d.agreed ? .confirmed : .pending
        s.waitingFor = d.agreed ? .coach : .client
        return s.change
    }

    /// Исправить время прошедшей сессии.
    static func fixTime(_ s: Session, date: Date, duration: Int, now: Date) throws -> Change? {
        if date.addingTimeInterval(TimeInterval(duration * 60)) > now { throw Invalid("Сессия должна закончиться в прошлом") }
        if abs(date.timeIntervalSince(s.date)) < 1 && duration == s.duration { return nil }
        var s = s
        s.editedFrom = s.editedFrom ?? s.date
        s.editedAt = now
        s.date = date
        s.duration = duration
        return s.change
    }

    /// Отмена коучем. В веб-версии «отменена» значит «отменил клиент», поэтому здесь «коуч не смог в это время».
    static func cancelByCoach(_ s: Session) -> Change {
        var s = s
        s.was = s.status.rawValue
        s.status = .declined
        s.declinedBy = nil
        return s.change
    }

    static func setNoShow(_ s: Session, _ value: Bool) -> Change {
        var s = s
        s.noShow = value
        return s.change
    }

    static func setOutsidePackage(_ s: Session, _ value: Bool) -> Change {
        var s = s
        s.outsidePackage = value
        return s.change
    }

    static func setOnline(_ s: Session, _ value: Bool) -> Change {
        var s = s
        s.online = value
        return s.change
    }

    static func setPreparation(_ s: Session, _ text: String) -> Change {
        var s = s
        s.preparation = String(text.prefix(Rules.textLimit))
        return s.change
    }

    /// Удалить сессию вместе с заметками коуча к ней.
    static func delete(_ s: Session, in space: SpaceSnapshot) -> [Change] {
        let notes = [NoteKind.coachSession, .coachShared].compactMap { space.note($0, session: s.id)?.id }
        return ([s.id] + notes).map { .delete(id: $0) }
    }

    // MARK: заметки к сессии, для обеих сторон

    static func saveNote(_ text: String, to s: Session, shared: Bool, in space: SpaceSnapshot, now: Date = Date()) -> Change {
        var n = space.note(.session(shared: shared, by: space.role), session: s.id) ?? .session(s, shared: shared, by: space.role)
        n.text = text
        n.at = now
        return n.change
    }

    /// Отправить другой стороне то, что сейчас в заметке.
    static func share(_ text: String, to s: Session, in space: SpaceSnapshot, now: Date = Date()) -> Change {
        var n = space.note(.session(shared: true, by: space.role), session: s.id) ?? .session(s, shared: true, by: space.role)
        n.text = text
        n.sharedText = text
        n.sentAt = now
        n.at = now
        return n.change
    }

    /// Другая сторона перестаёт видеть заметку, черновик остаётся у автора.
    static func revoke(_ n: Note) -> Change {
        var n = n
        n.revoke()
        return n.change
    }

    // MARK: новый клиент

    static func newClient(_ name: String, id: String = NewId.make()) -> Change {
        .put(id: id, kind: "client", data: ["name": .string(name)])
    }

    // MARK: клиент

    static func request(_ slot: Rules.Slot, duration: Int, online: Bool, comment: String, rules: Rules,
                        id: String = NewId.make()) -> Change? {
        guard let me = rules.space.clients.first, let date = free(slot, duration, rules) else { return nil }
        var s = Session(id: id, clientId: me.id, date: date, duration: duration, status: .pending, waitingFor: .coach,
                        online: online, createdBy: .client)
        s.comment = String(comment.prefix(Rules.textLimit))
        return s.change
    }

    static func move(_ s: Session, to slot: Rules.Slot, duration: Int, online: Bool, comment: String, reason: String,
                     rules: Rules) -> Change? {
        guard let date = free(slot, duration, rules, skip: s.id) else { return nil }
        var new = s
        new.late = rules.isLate(s)
        new.visit = nil
        new.movedFrom = s.date
        new.date = date
        new.duration = duration
        new.status = .pending
        new.waitingFor = .coach
        new.online = online
        new.comment = String(comment.prefix(Rules.textLimit))
        new.reason = clean(reason)
        return new.change
    }

    static func cancel(_ s: Session, reason: String, rules: Rules) -> Change {
        var new = s
        new.late = rules.isLate(s)
        new.was = s.status.rawValue
        new.status = .cancelled
        new.reason = clean(reason)
        return new.change
    }

    static func setComment(_ s: Session, _ text: String) -> Change {
        var s = s
        s.comment = String(text.prefix(Rules.textLimit))
        return s.change
    }

    private static func clean(_ reason: String) -> String {
        String(reason.trimmingCharacters(in: .whitespacesAndNewlines).prefix(Rules.reasonLimit))
    }

    /// nil, если время успели занять.
    private static func free(_ slot: Rules.Slot, _ duration: Int, _ rules: Rules, skip: String? = nil) -> Date? {
        guard rules.freeStarts(on: slot.key, duration: duration, skip: skip).contains(slot.minute) else { return nil }
        return slot.date(rules.calendar)
    }
}

// MARK: «Придёте?»

/// Напоминание на телефоне клиента за 30 часов до сессии, но не ночью.
public struct VisitReminder: Hashable, Sendable {
    public let sessionId: String
    public let at: Date
    public let title: String
    public let body: String

    /// Айфон хранит не больше 64 уведомлений, берём ближайшие.
    static let limit = 30

    /// Тихие часы: с 22:00 до 9:00 не беспокоим, напоминаем накануне в 21:00.
    static let quietFrom = 22, quietTo = 9, evening = 21

    /// Когда напомнить о сессии, которая начинается в `date`.
    public static func time(for date: Date, calendar: Calendar = .current) -> Date {
        let at = date.addingTimeInterval(-30 * Rules.hour)
        let hour = calendar.component(.hour, from: at)
        guard hour >= quietFrom || hour < quietTo else { return at }
        // До 9 утра последний вечер был вчера.
        let day = hour < quietTo ? calendar.date(byAdding: .day, value: -1, to: at) ?? at : at
        return calendar.date(bySettingHour: evening, minute: 0, second: 0, of: day) ?? at
    }

    public static func plan(_ space: SpaceSnapshot, now: Date) -> [VisitReminder] {
        guard space.role == .client else { return [] }
        return space.sessions.filter { $0.status == .confirmed && $0.visit == nil }
            .compactMap { s in
                let at = time(for: s.date)
                // Время прошло: на главной уже видна просьба подтвердить визит, повторно не шлём.
                guard at > now else { return nil }
                return VisitReminder(sessionId: s.id, at: at, title: "Придёте на сессию?",
                                     body: "\(Fmt.dated(s)). Подтвердите визит или перенесите, бесплатно это можно за сутки.")
            }
            .sorted { $0.at < $1.at }.prefix(limit).map { $0 }
    }
}
