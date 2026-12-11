import XCTest
@testable import Core

final class ModelTests: XCTestCase {
    let now = DateParse.parse("2026-12-11T09:00:00.000Z")!

    func space(_ rows: [Row], _ role: Role = .coach) -> SpaceSnapshot { .from(rows: rows, role: role, clientId: "c1", now: now) }
    let client = Row(id: "c1", kind: "client", data: ["name": "Анна"])

    func testUntouchedModelsWriteTheSameFields() throws {
        let rows: [Row] = [
            Row(id: "c1", kind: "client", data: ["name": "Анна", "archived": nil, "every": 7, "ava": "data:x", "contact": "@a", "tz": "Europe/Moscow",
                                                 "rq": "2026-12-01T10:00:00.123456+00:00", "pkgs": [["id": "p", "n": 5, "extra": 1, "paid": true, "paidAt": nil]], "future": "keep"]),
            Row(id: "s1", kind: "session", data: ["cid": "c1", "date": "2030-01-01T07:00:00Z", "dur": 90, "status": "confirmed", "comment": "К", "ccomment": "",
                                                  "by": "client", "wait": "coach", "fmt": "offline", "answeredAt": "x", "crx": ["👍"], "edited": ["from": "y"],
                                                  "visit": "2029-12-31T07:00:00+00:00", "paid": "free", "paidAt": nil]),
            Row(id: "t1", kind: "task", data: ["cid": "c1", "title": "A", "done": false, "comment": "", "coachComment": "", "ord": 1, "by": "coach",
                                               "deleted": nil, "sid": nil, "goal": nil, "deadline": nil, "steps": [["id": "a", "t": "Шаг", "done": true, "by": "coach", "z": 1]],
                                               "stepsAt": "q", "doneAt": nil, "doneBy": nil, "rx": [], "new": true]),
            Row(id: "g1", kind: "goal", data: ["cid": "c1", "title": "Г", "status": "active", "deadline": nil, "marks": [["at": "2026-12-01T10:00:00Z", "v": 5, "sid": "s"]],
                                               "marksAt": "m", "doneAt": nil, "statusAt": nil, "statusBy": nil, "refl": "", "reflAt": nil, "arch": nil, "archAt": nil, "archBy": nil, "ord": 1, "n": 2]),
            Row(id: "n-s1", kind: "note", data: ["cid": "c1", "sid": "s1", "text": "Н", "at": "2026-12-01T10:00:00Z", "k": 1]),
            Row(id: "nc-c1", kind: "note", data: ["cid": "c1", "text": "О", "at": nil]),
            Row(id: "free", kind: "note", data: ["cid": nil, "sid": nil, "title": "T", "text": "X", "at": "2026-12-01T10:00:00Z"]),
            Row(id: "sn-s1", kind: "snote", data: ["cid": "c1", "sid": "s1", "draft": "Ч", "text": "О", "sentAt": "2026-12-01T10:00:00Z", "rx": ["🔥"], "at": "2026-12-01T10:00:00Z"]),
            Row(id: "dy-c1-2026-12-01", kind: "diary", data: ["cid": "c1", "day": "2026-12-01", "mood": 3, "text": "", "shared": true, "at": "z"]),
            Row(id: "rv-c1", kind: "fb", data: ["cid": "c1", "sid": nil, "stars": 5, "text": "", "pub": true, "at": "z"]),
            Row(id: "in-c1", kind: "intake", data: ["cid": "c1", "answers": ["q1": "Да", "q2": nil], "sent": true]),
            Row(id: "d1", kind: "day", data: ["key": "2026-12-14", "from": "10:00", "to": "12:00", "busy": [["id": "b", "from": "11:00", "to": "11:30"]], "off": false, "own": true]),
            Row(id: "profile", kind: "profile", data: ["coachName": "Коуч", "settings": ["duration": 90, "week": [], "x": 1],
                                                       "intake": ["on": true, "questions": [["id": "q1", "text": "?", "req": true]]], "prof": ["about": "Я", "ava": "data:y", "prices": []]]),
        ]
        let s = space(rows)
        var written: [Change] = s.clients.map(\.change) + s.sessions.map(\.change) + s.tasks.map(\.change) + s.goals.map(\.change)
        written += s.notes.map(\.change) + s.diary.map(\.change) + s.feedback.map(\.change) + s.intakes.map(\.change)
        written += s.days.map(\.change) + [s.profile.change]
        XCTAssertEqual(written.count, rows.count)
        for r in rows {
            XCTAssertTrue(written.contains(.put(id: r.id, kind: r.kind, data: r.data!)), "\(r.kind) \(r.id) изменился при записи: \(written.first { $0.rowId == r.id }!)")
        }
    }

    func testSessionWritesOwnFieldsOnly() {
        let row = Row(id: "s1", kind: "session", data: ["cid": "c1", "date": "2030-01-01T07:00:00Z", "status": "pending", "wait": "coach", "answeredAt": "x"])
        guard case .put(let id, "session", let d) = Action.confirm(space([client, row]).sessions[0]) else { return XCTFail() }
        XCTAssertEqual(id, "s1")
        XCTAssertEqual(d["status"]?.string, "confirmed")
        XCTAssertEqual(d["answeredAt"]?.string, "x")
        XCTAssertEqual(d["date"]?.string, "2030-01-01T07:00:00Z", "дата уходит той же строкой, иначе сервер решит, что это перенос")
        XCTAssertNil(d["late"])
        XCTAssertNil(d["paid"])
    }

    func testPaymentActions() {
        let row = Row(id: "s1", kind: "session", data: ["cid": "c1", "date": "2026-12-01T07:00:00.000Z"])
        let s = space([client, row]).sessions[0]
        guard case .put(_, _, let paid) = Action.setPayment(s, .paid, now: now), case .put(_, _, let no) = Action.setPayment(s, .unpaid, now: now),
              case .put(_, _, let none) = Action.setPayment(s, nil) else { return XCTFail() }
        XCTAssertEqual(paid["paid"], true)
        XCTAssertEqual(paid["paidAt"]?.string, DateParse.string(now))
        XCTAssertEqual(no["paid"], false)
        XCTAssertNil(none["paid"])
    }

    func testClientActionsChanges() {
        let pkgs: JSONValue = [["id": "p", "n": 5, "paid": false], ["id": "q", "n": 5, "paid": false, "tar": "t"]]
        let c = space([Row(id: "c1", kind: "client", data: ["name": "Анна", "pkgs": pkgs, "ava": "a"])]).clients[0]
        guard case .put(_, _, let d) = Action.markPaid(c.packages[1], of: c, now: now) else { return XCTFail() }
        XCTAssertEqual(d["pkgs"]?.array?.map { $0["paid"] }, [false, true])
        XCTAssertEqual(d["pkgs"]?.array?[1]["tar"]?.string, "t")
        XCTAssertEqual(d["ava"]?.string, "a")
        guard case .put(_, _, let a) = Action.setArchived(c, true, now: now) else { return XCTFail() }
        XCTAssertEqual(a["archived"]?.string, DateParse.string(now))
    }

    func testRejectAndVisit() {
        let row = Row(id: "s1", kind: "session", data: ["cid": "c1", "date": "2030-01-01T07:00:00Z", "status": "pending", "wait": "client"])
        let s = space([client, row], .client).sessions[0]
        guard case .put(_, _, let no) = Action.reject(s), case .put(_, _, let yes) = Action.willCome(s, now: now) else { return XCTFail() }
        XCTAssertEqual(no["status"]?.string, "declined")
        XCTAssertEqual(no["declinedBy"]?.string, "client")
        XCTAssertEqual(yes["visit"]?.string, DateParse.string(now))
    }

    func testProposeCreatesPendingSessionForClient() {
        let profile = Row(id: "profile", kind: "profile", data: ["settings": ["duration": 90, "week": [["days": [0, 1, 2, 3, 4, 5, 6], "from": "10:00", "to": "20:00"]]]])
        let s = space([client, profile]), rules = Rules(s, now: now)
        let slot = Rules.Slot(key: "2026-12-18", minute: 660)
        guard case .put("new", "session", let d)? = Action.propose(slot, to: s.clients[0], rules: rules, id: "new") else { return XCTFail() }
        XCTAssertEqual(d["wait"]?.string, "client")
        XCTAssertEqual(d["by"]?.string, "coach")
        XCTAssertEqual(d["status"]?.string, "pending")
        XCTAssertEqual(d["dur"]?.int, 90)
        XCTAssertEqual(DateParse.parse(d["date"]?.string), slot.date())
        XCTAssertNil(Action.propose(.init(key: "2026-12-18", minute: 300), to: s.clients[0], rules: rules), "время уже занято")
    }

    func testApplyingChanges() {
        let rows = [client, Row(id: "a", kind: "note", data: [:])]
        let r = rows.applying([.put(id: "c1", kind: "client", data: ["name": "Б"]), .delete(id: "a"), .put(id: "n", kind: "note", data: [:]), .delete(id: "нет")])
        XCTAssertEqual(r.map(\.id), ["c1", "n"])
        XCTAssertEqual(r[0]["name"].string, "Б")
    }

    func testServerMicrosecondsDate() {
        let d = DateParse.parse("2026-12-11T09:00:00.123456+00:00")
        XCTAssertNotNil(d)
        XCTAssertEqual(d!.timeIntervalSince(now), 0.123, accuracy: 0.001)
    }

    func testFormatting() {
        XCTAssertEqual(Fmt.rub(22000), "22\u{A0}000\u{A0}₽")
        XCTAssertEqual(Fmt.rub(900), "900\u{A0}₽")
        XCTAssertEqual(Fmt.rub(1234567), "1\u{A0}234\u{A0}567\u{A0}₽")
        XCTAssertEqual(Fmt.duration(90), "1 ч 30 мин")
        XCTAssertEqual(Fmt.duration(60), "1 ч")
        XCTAssertEqual(Fmt.hours(90), "1,5")
        XCTAssertEqual(Fmt.hours(120), "2")
        XCTAssertEqual(Fmt.zone("Asia/Novosibirsk", now: now), "Новосибирск (UTC+7)")
        XCTAssertEqual(Fmt.zoneNow("Asia/Novosibirsk", now: now, local: TimeZone(identifier: "Europe/Moscow")!),
                       "Новосибирск (UTC+7) · сейчас 16:00 · на 4 ч позже вас")
        XCTAssertEqual(Frequency.title(14), "Раз в 2 недели")
        XCTAssertEqual(Frequency.title(nil), "Не задана")
    }
}
