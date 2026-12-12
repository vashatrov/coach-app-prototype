import XCTest
@testable import Core

/// Запись, перенос, отмена, заметки к сессии. «Сейчас» пятница 11 декабря 2026, 12:00.
final class SessionActionTests: XCTestCase {
    private let h = RulesTests()
    private var now: Date { h.now }
    private func at(_ d: Int, _ hour: Int, _ m: Int = 0) -> Date { RulesTests.at(d, hour, m) }
    private func data(_ c: Change?) -> JSONValue {
        if case .put(_, _, let d)? = c { return d }
        XCTFail("ожидалась запись")
        return [:]
    }
    private func rules(_ rows: [Row], role: Role = .client, prof: JSONValue = [:], _ settings: [String: JSONValue?] = [:]) -> Rules {
        h.rules([h.client(), h.profile(settings, prof: prof)] + rows, role: role)
    }
    private func slot(_ d: Int, _ minute: Int) -> Rules.Slot { .init(key: "2026-12-\(d)", minute: minute) }

    // MARK: коуч

    func testCoachBooks() throws {
        let agreed = data(try Action.book(.init(date: at(14, 10), duration: 90, online: false, preparation: " Блокнот "), clientId: "c1", now: now))
        XCTAssertEqual(agreed["status"], "confirmed")
        XCTAssertEqual(agreed["wait"], "coach")
        XCTAssertEqual(agreed["by"], "coach")
        XCTAssertEqual(agreed["fmt"], "offline")
        XCTAssertEqual(agreed["ccomment"], "Блокнот")
        let offer = data(try Action.book(.init(date: at(14, 10), duration: 60, agreed: false), clientId: "c1", now: now))
        XCTAssertEqual(offer["status"], "pending")
        XCTAssertEqual(offer["wait"], "client")
        let past = data(try Action.book(.init(date: at(10, 10), duration: 60, agreed: false), clientId: "c1", now: now))
        XCTAssertEqual(past["status"], "confirmed", "прошедшая сразу попадает в историю")
        XCTAssertThrowsError(try Action.book(.init(date: at(11, 11, 30), duration: 60), clientId: "c1", now: now))
    }

    func testOverlap() {
        let r = rules([h.session("s", h.iso(14, 12)), h.session("x", h.iso(14, 15), ["status": "cancelled"])], role: .coach)
        XCTAssertEqual(r.overlap(at(14, 11, 30), duration: 60)?.id, "s")
        XCTAssertNil(r.overlap(at(14, 11), duration: 60))
        XCTAssertNil(r.overlap(at(14, 12), duration: 60, skip: "s"))
        XCTAssertNil(r.overlap(at(14, 15), duration: 60))
    }

    func testCoachReschedules() throws {
        let s = rules([h.session("s", h.iso(14, 12), ["visit": h.iso(11, 9), "late": true])], role: .coach).space.sessions[0]
        let d = data(try Action.reschedule(s, .init(date: at(15, 12), duration: 60, agreed: false), now: now))
        XCTAssertEqual(d["movedFrom"], h.iso(14, 12))
        XCTAssertEqual(d["status"], "pending")
        XCTAssertEqual(d["wait"], "client")
        XCTAssertNil(d["visit"])
        XCTAssertNil(d["late"])
        XCTAssertEqual(data(try Action.reschedule(s, .init(date: at(15, 12), duration: 60), now: now))["status"], "confirmed")
        XCTAssertThrowsError(try Action.reschedule(s, .init(date: at(10, 12), duration: 60), now: now))
    }

    func testFixPastTimeKeepsFirstDate() throws {
        let s = rules([h.session("s", h.iso(10, 12))], role: .coach).space.sessions[0]
        XCTAssertNil(try Action.fixTime(s, date: at(10, 12), duration: 60, now: now))
        let first = data(try Action.fixTime(s, date: at(10, 14), duration: 90, now: now))
        XCTAssertEqual(first["edited"]?["from"], h.iso(10, 12))
        let again = rules([h.row("s", "session", first)], role: .coach).space.sessions[0]
        let second = data(try Action.fixTime(again, date: at(9, 9), duration: 60, now: now))
        XCTAssertEqual(second["edited"]?["from"], h.iso(10, 12), "помним самое первое время")
        XCTAssertEqual(second["date"], h.iso(9, 9))
        XCTAssertThrowsError(try Action.fixTime(s, date: at(11, 11, 30), duration: 60, now: now))
    }

    func testCoachCancelDoesNotLookLikeClientCancel() {
        let s = rules([h.session("s", h.iso(14, 12))], role: .coach).space.sessions[0]
        let d = data(Action.cancelByCoach(s))
        XCTAssertEqual(d["status"], "declined")
        XCTAssertEqual(d["was"], "confirmed")
        let after = rules([h.row("s", "session", d)], role: .coach)
        XCTAssertTrue(after.cancellations().isEmpty)
        XCTAssertEqual(after.freeStarts(on: "2026-12-14").contains(720), true)
    }

    func testDeleteTakesNotes() {
        let r = rules([h.session("s", h.iso(10, 12)), h.row("n-s", "note", ["cid": "c1", "sid": "s", "text": "x"])], role: .coach)
        XCTAssertEqual(Action.delete(r.space.sessions[0], in: r.space), [.delete(id: "s"), .delete(id: "n-s")])
    }

    func testNotesShareEditRevoke() {
        let base = rules([h.session("s", h.iso(10, 12))], role: .coach), s = base.space.sessions[0]
        guard case .put("n-s", "note", let own) = Action.saveNote("Моё", to: s, shared: false, in: base.space, now: now) else { return XCTFail() }
        XCTAssertEqual(own["text"], "Моё")
        let draft = Action.saveNote("Черновик", to: s, shared: true, in: base.space, now: now)
        XCTAssertEqual(data(draft)["text"], "")
        XCTAssertEqual(data(draft)["draft"], "Черновик")
        func note(_ c: Change) -> Note { rules([h.row("s", "session", s.data), h.row(c.rowId, "snote", data(c))], role: .coach).space.notes[0] }
        let sent = note(Action.share("Привет", to: s, in: base.space, now: now))
        XCTAssertEqual(sent.id, "sn-s")
        XCTAssertTrue(sent.isShared)
        XCTAssertFalse(sent.hasUnsentEdits)
        var edited = sent
        edited.text = "Привет!"
        XCTAssertTrue(edited.hasUnsentEdits)
        let back = note(Action.revoke(sent))
        XCTAssertFalse(back.isShared)
        XCTAssertEqual(back.text, "Привет", "черновик остаётся")
        XCTAssertEqual(back.sharedText, "")
    }

    // MARK: клиент

    func testBookingDurationsAndPrices() {
        let prof: JSONValue = ["prices": [["id": "a", "n": 1, "dur": 90, "price": 7000], ["id": "b", "n": 5, "dur": 60, "price": 20000]]]
        let r = rules([], prof: prof)
        XCTAssertEqual(r.bookingDurations, [60, 90])
        XCTAssertEqual(r.singlePrice(90), 7000)
        XCTAssertEqual(r.singlePrice(60), 0)
        let days = r.bookingCalendar(duration: 60)
        XCTAssertEqual(days.count, 21)
        XCTAssertEqual(days[0].starts.first, 750, "сегодня только позже, чем сейчас")
        XCTAssertEqual(days[1].starts, [])
    }

    func testClientRequests() {
        let r = rules([h.session("s", h.iso(14, 12))])
        let d = data(Action.request(slot(14, 600), duration: 60, online: false, comment: "Тема", rules: r))
        XCTAssertEqual(d["status"], "pending")
        XCTAssertEqual(d["wait"], "coach")
        XCTAssertEqual(d["by"], "client")
        XCTAssertEqual(d["fmt"], "offline")
        XCTAssertEqual(d["date"], h.iso(14, 10))
        XCTAssertNil(Action.request(slot(14, 720), duration: 60, online: true, comment: "", rules: r), "время занято")
    }

    func testClientMovesAndCancels() {
        let r = rules([h.session("far", h.iso(14, 12)), h.session("near", h.iso(12, 11), ["visit": h.iso(11, 9)])])
        let near = r.space.session("near")!, far = r.space.session("far")!
        let moved = data(Action.move(near, to: slot(15, 600), duration: 60, online: true, comment: "", reason: " Заболел ", rules: r))
        XCTAssertEqual(moved["late"], true)
        XCTAssertEqual(moved["movedFrom"], h.iso(12, 11))
        XCTAssertEqual(moved["reason"], "Заболел")
        XCTAssertNil(moved["visit"])
        XCTAssertNotNil(Action.move(far, to: slot(14, 750), duration: 60, online: true, comment: "", reason: "", rules: r), "своё время не мешает")
        let cancelled = data(Action.cancel(far, reason: "", rules: r))
        XCTAssertEqual(cancelled["status"], "cancelled")
        XCTAssertEqual(cancelled["was"], "confirmed")
        XCTAssertNil(cancelled["late"])
        XCTAssertTrue(r.changeRule(near).isLate)
        XCTAssertTrue(r.changeRule(far).text.hasPrefix("Бесплатно перенести или отменить можно до 13 дек"))
    }

    func testCanChange() {
        let r = rules([h.session("ok", h.iso(14, 12)), h.session("offer", h.iso(14, 13), ["status": "pending", "wait": "client"]),
                       h.session("ask", h.iso(14, 16), ["status": "pending", "wait": "coach"]), h.session("old", h.iso(1, 12)),
                       h.session("gone", h.iso(15, 12), ["status": "cancelled"])])
        XCTAssertEqual(Set(r.space.sessions.filter(r.canChange).map(\.id)), ["ok", "ask"])
    }

    func testVisitReminders() {
        let rows = [h.session("ok", h.iso(14, 18)), h.session("soon", h.iso(12, 12)), h.session("yes", h.iso(15, 12), ["visit": h.iso(11, 9)]),
                    h.session("ask", h.iso(15, 16), ["status": "pending"])]
        let plan = VisitReminder.plan(rules(rows).space, now: now)
        XCTAssertEqual(plan.map(\.sessionId), ["ok"])
        XCTAssertEqual(plan[0].at, at(13, 12))
        XCTAssertEqual(VisitReminder.plan(rules(rows, role: .coach).space, now: now), [])
    }

    func testQuietHours() throws {
        func fire(_ fire: Date) -> Date { VisitReminder.time(for: fire.addingTimeInterval(30 * Rules.hour)) }
        XCTAssertEqual(fire(at(13, 12)), at(13, 12), "днём без изменений")
        XCTAssertEqual(fire(at(13, 3)), at(12, 21), "ночью: накануне вечером")
        XCTAssertEqual(fire(at(13, 23, 30)), at(13, 21), "поздно вечером: в 21:00 того же дня")
        XCTAssertEqual(fire(at(13, 21, 59)), at(13, 21, 59))
        XCTAssertEqual(fire(at(13, 22)), at(13, 21), "22:00 уже тихий час")
        XCTAssertEqual(fire(at(13, 8, 59)), at(12, 21))
        XCTAssertEqual(fire(at(13, 9)), at(13, 9), "9:00 уже можно")
        XCTAssertEqual(VisitReminder.time(for: at(15, 10)), at(13, 21), "сессия в 10:00")
    }

    func testQuietHoursAcrossClockChange() throws {
        // Берлин, ночь на 29 марта 2026: в 2:00 часы переводят на 3:00.
        var berlin = Calendar(identifier: .gregorian)
        berlin.timeZone = try XCTUnwrap(TimeZone(identifier: "Europe/Berlin"))
        func local(_ d: Int, _ hour: Int) throws -> Date {
            try XCTUnwrap(berlin.date(from: DateComponents(year: 2026, month: 3, day: d, hour: hour)))
        }
        XCTAssertEqual(VisitReminder.time(for: try local(30, 10), calendar: berlin), try local(28, 21))
    }

    func testVisitIsAskedFromReminderOn() {
        // Сессия 12 декабря в 20:00: 30 часов до неё будет 11-го в 14:00. Сессия 13-го в 4:00: напоминание 11-го в 21:00.
        let rows = [h.session("day", h.iso(12, 20)), h.session("night", h.iso(13, 4))]
        func asked(_ t: Date) -> [String] {
            let r = Rules(rules(rows).space, now: t)
            return r.space.sessions.filter(r.needsVisit).map(\.id)
        }
        XCTAssertEqual(asked(at(11, 13, 59)), [])
        XCTAssertEqual(asked(at(11, 14)), ["day"])
        XCTAssertEqual(asked(at(11, 20, 59)), ["day"])
        XCTAssertEqual(asked(at(11, 21)), ["day", "night"])
        XCTAssertEqual(VisitReminder.plan(rules(rows).space, now: at(11, 21)), [], "прошедшее время не повторяем")
    }
}
