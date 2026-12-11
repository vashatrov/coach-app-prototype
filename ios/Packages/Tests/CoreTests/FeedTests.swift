import XCTest
@testable import Core

final class FeedTests: XCTestCase {
    let now = DateParse.parse("2026-12-11T09:00:00.000Z")!
    let client = Row(id: "c1", kind: "client", data: ["name": "Анна"])
    let date: JSONValue = "2026-12-20T09:00:00.000Z"

    func space(_ rows: [Row], _ role: Role = .coach) -> SpaceSnapshot { .from(rows: [client] + rows, role: role, clientId: "c1", now: now) }
    func s(_ extra: [String: JSONValue?]) -> Row {
        Row(id: "s", kind: "session", data: (["cid": "c1", "date": date, "dur": 60, "status": "confirmed", "by": "client"] as JSONValue).setting(extra))
    }
    /// Что появится в ленте, если строки `a` сменились на `b`.
    func events(_ a: [Row], _ b: [Row], _ role: Role = .coach) -> [String] {
        var f = Feed()
        f.sync(space(a, role), now: now)
        f.sync(space(b, role), now: now)
        return f.events.map(\.text)
    }
    var when: String { Fmt.dated(Session(id: "", clientId: "", date: DateParse.parse(date.string)!)) }

    func testFirstSnapshotIsSilent() {
        var f = Feed()
        f.sync(space([s(["status": "pending", "wait": "coach"])]), now: now)
        XCTAssertTrue(f.events.isEmpty)
        XCTAssertNotNil(f.snapshot)
    }

    func testSessionsForCoach() {
        let ask = s(["status": "pending", "wait": "coach"]), offer = s(["status": "pending", "wait": "client", "by": "coach"])
        XCTAssertEqual(events([], [ask]), ["Просит запись: \(when)"])
        XCTAssertEqual(events([], [offer]), [], "своё предложение не событие")
        XCTAssertEqual(events([offer], [s([:])]), ["Принято ваше предложение: \(when)"])
        XCTAssertEqual(events([offer], [s(["status": "declined", "declinedBy": "client"])]), ["Отклонено ваше предложение: \(when)"])
        XCTAssertEqual(events([s([:])], [s(["status": "cancelled", "late": true, "reason": "Болею"])]),
                       ["Отменена запись: \(when) · поздняя отмена · причина: Болею"])
        XCTAssertEqual(events([ask], [s(["status": "cancelled"])]), ["Отменён запрос: \(when)"])
        XCTAssertEqual(events([s([:])], [s(["visit": "2026-12-11T09:00:00Z"])]), ["Подтверждён визит: \(when)"])
        XCTAssertEqual(events([s(["date": "2026-12-19T09:00:00.000Z"])], [s(["status": "pending", "wait": "coach", "late": true])]),
                       ["Просит перенести на \(when) · меньше чем за 24 ч"])
        XCTAssertEqual(events([ask], [s([:])]), [], "коуч сам подтвердил")
    }

    func testSessionsForClient() {
        let ask = s(["status": "pending", "wait": "coach"])
        XCTAssertEqual(events([], [s(["status": "pending", "wait": "client"])], .client), ["Предлагает запись: \(when)"])
        XCTAssertEqual(events([], [s([:])], .client), ["Новая запись: \(when)"])
        XCTAssertEqual(events([ask], [s([:])], .client), ["Запись подтверждена: \(when)"])
        XCTAssertEqual(events([ask], [s(["status": "declined"])], .client), ["Время не подошло: \(when)"])
        XCTAssertEqual(events([s([:])], [], .client), ["Запись отменена: \(when)"])
        XCTAssertEqual(events([s([:])], []), [], "коуч сам удалил сессию")
    }

    func testTasks() {
        func t(_ extra: [String: JSONValue?]) -> Row { Row(id: "t", kind: "task", data: (["cid": "c1", "title": "Х", "by": "coach", "ord": 1, "sid": nil] as JSONValue).setting(extra)) }
        XCTAssertEqual(events([], [t(["by": "client"])]), ["Новое задание: «Х»"])
        XCTAssertEqual(events([], [t([:])]), [])
        XCTAssertEqual(events([t([:])], [t(["done": true, "doneBy": "client"])]), ["Выполнено задание «Х»"])
        XCTAssertEqual(events([t([:])], [t(["comment": "Сложно"])]), ["Комментарий к заданию «Х»"])
        XCTAssertEqual(events([], [t([:])], .client), ["Новое задание: «Х»"])
        XCTAssertEqual(events([t([:])], [t(["rx": ["🎉"]])], .client), ["🎉 за задание «Х»"])
        XCTAssertEqual(events([t([:])], [t(["steps": [["id": "1", "t": "a", "by": "coach"], ["id": "2", "t": "b", "by": "coach"]]])], .client),
                       ["Новые шаги (2) в задании «Х»"])
    }

    func testGoals() {
        func g(_ extra: [String: JSONValue?]) -> Row { Row(id: "g", kind: "goal", data: (["cid": "c1", "title": "Ц", "status": "active", "marks": []] as JSONValue).setting(extra)) }
        XCTAssertEqual(events([g([:])], [g(["status": "done", "statusBy": "client"])]), ["Цель достигнута: «Ц»"])
        XCTAssertEqual(events([g([:])], [g(["marks": [["at": "x", "v": 7, "by": "client"]]])]), ["Самооценка по цели «Ц»: 7 из 10"])
        XCTAssertEqual(events([g([:])], [g(["arch": "2026-12-11T09:00:00Z", "archBy": "client"])]), ["Цель убрана в архив: «Ц»"])
        XCTAssertEqual(events([g([:])], [g(["refl": "Да", "reflAt": "2026"])]), ["Итоги по цели «Ц»"])
        XCTAssertEqual(events([], [g([:])], .client), ["Новая цель: «Ц»"])
    }

    func testNotesReviewDiaryIntakePhoto() {
        let base = [s([:]), Row(id: "t", kind: "task", data: ["cid": "c1", "title": "Х", "sid": nil])]
        func new(_ r: Row, _ role: Role = .coach) -> [String] { events(base, base + [r], role) }
        let sent: JSONValue = ["cid": "c1", "sid": "s", "text": "a", "sentAt": "2026-12-11T09:00:00Z"]
        let day = Fmt.shortDay(DateParse.parse(date.string)!)
        XCTAssertEqual(new(Row(id: "cs-s", kind: "csnote", data: sent)), ["Заметка к сессии \(day)"])
        XCTAssertEqual(new(Row(id: "p", kind: "pnote", data: sent)), ["Заметка к сессии \(day)"])
        XCTAssertEqual(new(Row(id: "sn-s", kind: "snote", data: sent), .client), ["Заметка к сессии \(day)"])
        XCTAssertEqual(new(Row(id: "rv-c1", kind: "fb", data: ["cid": "c1", "stars": 5, "at": "2026-12-11T09:00:00Z"])), ["Новый отзыв: 5 из 5"])
        XCTAssertEqual(events(base + [Row(id: "rv-c1", kind: "fb", data: ["cid": "c1", "stars": 5])], base), ["Клиент удалил отзыв"])
        XCTAssertEqual(new(Row(id: "in-c1", kind: "intake", data: ["cid": "c1", "sent": true])), ["Заполнена анкета знакомства"])
        XCTAssertEqual(new(Row(id: "d", kind: "diary", data: ["cid": "c1", "day": .string(DayKey.of(now)), "mood": 4, "shared": true])),
                       ["Запись в дневнике: сегодня"])
        XCTAssertEqual(new(Row(id: "im", kind: "img", data: ["cid": "c1", "tid": "t", "by": "client"])), ["Фото к заданию «Х»"])
        XCTAssertEqual(new(Row(id: "im", kind: "img", data: ["cid": "c1", "tid": "t", "by": "client"]), .client), [])
    }

    func testUnreadDuplicatesReadMarkAndAge() throws {
        let ask = s(["status": "pending", "wait": "coach"])
        var f = Feed()
        f.sync(space([]), now: now)
        for _ in 0..<2 {
            f.sync(space([ask]), now: now)
            f.sync(space([]), now: now)
        }
        XCTAssertEqual(f.events.count, 1, "непрочитанное событие не повторяется")
        XCTAssertFalse(f.markRead(now: now) { $0.clientId == "другой" })
        XCTAssertTrue(f.markRead(now: now) { $0.clientId == "c1" })
        XCTAssertTrue(f.unread.isEmpty)
        f.sync(space([ask]), now: now)
        XCTAssertEqual(f.events.count, 2)
        let back = try JSONDecoder().decode(Feed.self, from: JSONEncoder().encode(f))
        XCTAssertEqual(back, f)
        f.sync(space([ask]), now: now.addingTimeInterval(31 * 86400))
        XCTAssertTrue(f.events.isEmpty, "старше 30 дней пропадают")
    }

    func testNoMoreThanEighty() {
        var f = Feed()
        f.sync(space([]), now: now)
        f.sync(space((0..<100).map { Row(id: "t\($0)", kind: "task", data: ["cid": "c1", "title": .string("\($0)"), "by": "client", "sid": nil]) }), now: now)
        XCTAssertEqual(f.events.count, 80)
    }
}
