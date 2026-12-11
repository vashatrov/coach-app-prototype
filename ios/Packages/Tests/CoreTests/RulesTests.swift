import XCTest
@testable import Core

/// Правила из app.js: у каждого правила свой тест. «Сейчас» всегда пятница 11 декабря 2026, 12:00.
final class RulesTests: XCTestCase {
    let now = RulesTests.at(11, 12)

    static func at(_ day: Int, _ hour: Int, _ minute: Int = 0, month: Int = 12) -> Date {
        Calendar.current.date(from: DateComponents(year: 2026, month: month, day: day, hour: hour, minute: minute))!
    }
    func iso(_ day: Int, _ hour: Int, _ minute: Int = 0, month: Int = 12) -> JSONValue {
        .string(DateParse.string(Self.at(day, hour, minute, month: month)))
    }
    func row(_ id: String, _ kind: String, _ data: JSONValue) -> Row { Row(id: id, kind: kind, data: data) }
    func session(_ id: String, _ date: JSONValue, _ extra: [String: JSONValue?] = [:], cid: String = "c1") -> Row {
        let base: JSONValue = ["cid": .string(cid), "date": date, "dur": 60, "status": "confirmed"]
        return row(id, "session", base.setting(extra))
    }
    func client(_ id: String = "c1", _ name: String = "Анна Тестова", _ extra: [String: JSONValue?] = [:]) -> Row {
        row(id, "client", (["name": .string(name)] as JSONValue).setting(extra))
    }
    /// Пн–Пт 10–20, обед 14–15, сессия 60 минут.
    func profile(_ settings: [String: JSONValue?] = [:], prof: JSONValue = [:], intake: JSONValue = ["on": false, "questions": []]) -> Row {
        let base: JSONValue = ["duration": 60, "buffer": 0, "week": [
            ["id": "w", "days": [0, 1, 2, 3, 4], "from": "10:00", "to": "20:00", "brk": ["from": "14:00", "to": "15:00"]],
        ]]
        return row("profile", "profile", ["coachName": "Коуч", "settings": base.setting(settings), "prof": prof, "intake": intake])
    }
    func rules(_ rows: [Row], role: Role = .coach, now: Date? = nil, hidden: Set<String> = []) -> Rules {
        let n = now ?? self.now
        return Rules(.from(rows: rows, role: role, clientId: "c1", now: n), now: n, hidden: hidden)
    }

    // MARK: запросы и отмены

    func testRequestsSkipProposalsPastAndAnswered() {
        let r = rules([client(),
                       session("ask", iso(14, 10), ["status": "pending", "wait": "coach"]),
                       session("offer", iso(14, 12), ["status": "pending", "wait": "client"]),
                       session("old", iso(10, 10), ["status": "pending", "wait": "coach"]),
                       session("ok", iso(15, 10))])
        XCTAssertEqual(r.requests().map(\.id), ["ask"])
        XCTAssertEqual(r.requests(of: "c2").count, 0)
        XCTAssertEqual(r.upcoming().map(\.id), ["ok"])
        XCTAssertEqual(r.next(of: "c1")?.id, "ask", "ближайшая запись клиента включает неподтверждённые")
    }

    func testCancellationsOnlyConfirmedAndAhead() {
        let r = rules([client(),
                       session("c", iso(14, 10), ["status": "cancelled", "was": "confirmed", "late": true, "reason": "Заболела"]),
                       session("p", iso(14, 11), ["status": "cancelled", "was": "pending"]),
                       session("old", iso(1, 10), ["status": "cancelled", "was": "confirmed"])])
        XCTAssertEqual(r.cancellations().map(\.id), ["c"])
        XCTAssertTrue(r.cancellations()[0].late)
    }

    func testNeedsVisitThirtyHours() {
        let r = rules([client(), session("a", iso(12, 17)), session("b", iso(12, 19)), session("c", iso(12, 10), ["visit": iso(11, 10)]),
                       session("d", iso(11, 11, 30)), session("e", iso(12, 9), ["status": "pending"])])
        XCTAssertEqual(r.space.sessions.filter(r.needsVisit).map(\.id), ["a"])
    }

    // MARK: оплата и пакеты

    func testPackageIsUsedInOrderFromItsStart() {
        let pkgs: JSONValue = [["id": "p2", "n": 5, "at": "2026-12-05", "price": 20000, "paid": false],
                               ["id": "p1", "n": 2, "at": "2026-11-10", "price": 9000, "paid": true]]
        let r = rules([client("c1", "Анна", ["pkgs": pkgs]),
                       session("before", iso(1, 10, month: 11)), session("s1", iso(11, 10, month: 11)),
                       session("free", iso(12, 10, month: 11), ["nopkg": true]),
                       session("s2", iso(20, 10, month: 11), ["noshow": true]),
                       session("gap", iso(2, 10)), session("s3", iso(6, 10)), session("next", iso(20, 10))])
        let c = r.space.clients[0], use = r.packageUse(of: c)
        XCTAssertEqual(use.packages.map(\.id), ["p1", "p2"])
        XCTAssertEqual(use.bySession["s1"]?.index, 1)
        XCTAssertEqual(use.bySession["s2"]?.index, 2, "неявка тоже списывается")
        XCTAssertNil(use.bySession["free"])
        XCTAssertNil(use.bySession["before"])
        XCTAssertNil(use.bySession["gap"], "первый пакет кончился, второй ещё не начался")
        XCTAssertEqual(use.bySession["s3"]?.package.id, "p2")
        XCTAssertEqual(use.active.map(\.id), ["p2"])
        XCTAssertEqual(use.left(use.active[0]), 4)
        XCTAssertEqual(r.unpaidPackages(c).map(\.id), ["p2"])
        XCTAssertEqual(r.toAskPayment(c).map(\.id), ["gap"], "по пакету и старше 14 дней не спрашиваем")
    }

    func testPaymentQuestionsAndDebt() {
        let prices: JSONValue = [["id": "t1", "n": 1, "dur": 90, "price": 7000], ["id": "t2", "n": 1, "dur": 60, "price": 5000],
                                 ["id": "t3", "n": 5, "dur": 60, "price": 20000], ["id": "bad", "n": 1, "dur": 60, "price": 0]]
        let r = rules([profile(prof: ["prices": prices]), client(),
                       session("ask", iso(10, 10)), session("due", iso(9, 10), ["paid": false]),
                       session("due90", iso(8, 10), ["paid": false, "dur": 90]),
                       session("paid", iso(7, 10), ["paid": true]), session("free", iso(6, 10), ["paid": "free"]),
                       session("now", iso(11, 11, 30)), session("old", iso(26, 10, month: 11))])
        let c = r.space.clients[0]
        XCTAssertEqual(r.toAskPayment(c).map(\.id), ["ask"], "идёт сейчас и старше 14 дней: не спрашиваем")
        XCTAssertEqual(r.unpaid(c).map(\.id), ["due90", "due"])
        XCTAssertEqual(r.debt(c), 12000)
        XCTAssertEqual(r.space.profile.tariffs.map(\.id), ["t2", "t1", "t3"])
    }

    // MARK: свободное время

    func testFreeStartsTemplateLunchAndSessions() {
        // Понедельник 14 декабря, занято 11:00–12:00.
        let r = rules([profile(), client(), session("s", iso(14, 11))])
        let t = r.freeStarts(on: "2026-12-14")
        XCTAssertEqual(t.prefix(3), [600, 720, 750])
        XCTAssertTrue(t.contains(13 * 60))
        XCTAssertFalse(t.contains(13 * 60 + 30), "не залезать на обед")
        XCTAssertEqual(t.last, 19 * 60)
        XCTAssertEqual(r.freeStarts(on: "2026-12-12"), [], "суббота выходной")
        XCTAssertEqual(r.freeStarts(on: "2026-12-10"), [], "прошедший день")
    }

    func testFreeStartsTodayBufferAndOtherClients() {
        let r = rules([profile(["buffer": 30]), client(), row("x", "session", ["date": iso(11, 16), "dur": 60, "status": "confirmed"])], role: .client)
        XCTAssertEqual(r.space.busy.count, 1)
        XCTAssertEqual(r.freeStarts(on: "2026-12-11"), [750, 780, 1050, 1080, 1110, 1140],
                       "после 12:00, с перерывом 30 минут вокруг чужой сессии 16–17 и обедом")
    }

    func testDailyLimit() {
        let r = rules([profile(["maxM": 120]), client(), session("a", iso(14, 10)), session("b", iso(15, 10)), session("c", iso(15, 11)),
                       session("d", iso(15, 12), ["status": "cancelled"])])
        XCTAssertFalse(r.freeStarts(on: "2026-12-14").isEmpty)
        XCTAssertTrue(r.freeStarts(on: "2026-12-15").isEmpty)
        XCTAssertTrue(r.freeStarts(on: "2026-12-14", duration: 90).isEmpty)
    }

    func testDayExceptions() {
        let r = rules([profile(),
                       row("d1", "day", ["key": "2026-12-14", "off": true]),
                       row("d2", "day", ["key": "2026-12-12", "from": "14:00", "to": "16:00", "own": true]),
                       row("d3", "day", ["key": "2026-12-15", "own": false, "busy": [["id": "b", "from": "10:00", "to": "19:00"]]])])
        XCTAssertNil(r.workDay("2026-12-14"))
        XCTAssertEqual(r.freeStarts(on: "2026-12-12"), [840, 870, 900], "своё время вместо шаблона, обед шаблона не действует")
        XCTAssertEqual(r.freeStarts(on: "2026-12-15"), [1140])
    }

    // MARK: «Пора записать снова»

    func testRebookSameTimeNextWeek() {
        // Сессия в четверг 10 декабря в 11:00, раз в неделю: предложить четверг 17 декабря, 11:00.
        let r = rules([profile(), client("c1", "Анна", ["every": 7]), session("l", iso(10, 11))])
        let b = r.rebook(r.space.clients[0])
        XCTAssertEqual(b?.slot, Rules.Slot(key: "2026-12-17", minute: 660))
        XCTAssertEqual(b?.slot?.time, "11:00")
        XCTAssertEqual(r.rebookList().count, 1)
    }

    func testRebookNearestFreeTime() {
        let r = rules([profile(), client("c1", "Анна", ["every": 7]), client("c2", "Борис", ["every": 0]),
                       session("l", iso(10, 11)), session("busy", iso(17, 11), cid: "c2")])
        XCTAssertEqual(r.rebook(r.space.client("c1")!)?.slot, Rules.Slot(key: "2026-12-17", minute: 600))
        let off = rules([profile(), client("c1", "Анна", ["every": 7]), session("l", iso(10, 11)),
                         row("d", "day", ["key": "2026-12-17", "off": true])])
        XCTAssertEqual(off.rebook(off.space.clients[0])?.slot?.key, "2026-12-18", "закрытый день пропускаем")
    }

    func testRebookConditions() {
        let last = session("l", iso(10, 11))
        func due(_ extra: [String: JSONValue?], _ more: [Row] = [], now: Date? = nil, hidden: Set<String> = []) -> Bool {
            let r = rules([profile(), client("c1", "Анна", extra), last] + more, now: now, hidden: hidden)
            return r.rebook(r.space.clients[0]) != nil
        }
        XCTAssertTrue(due(["every": 14]))
        XCTAssertFalse(due(["every": 0]), "по договорённости")
        XCTAssertFalse(due(["every": 7, "archived": iso(11, 9)]))
        XCTAssertFalse(due(["every": 7], [session("f", iso(20, 11), ["status": "pending"])]), "уже есть запись")
        XCTAssertFalse(due(["every": 7], now: Self.at(10, 12, 30)), "прошло меньше часа")
        XCTAssertFalse(due(["every": 7], now: Self.at(25, 12)), "прошло больше 14 дней")
        XCTAssertFalse(due(["every": 7], hidden: ["cnb-l"]), "коуч нажал «Позже»")
    }

    func testRebookAsksCoachButNotClient() {
        let rows = [profile(), client(), session("l", iso(10, 11))]
        let coach = rules(rows)
        XCTAssertEqual(coach.rebook(coach.space.clients[0])?.asksFrequency, true)
        let me = rules(rows, role: .client)
        XCTAssertEqual(me.rebook(me.space.clients[0])?.slot?.key, "2026-12-17", "клиенту по умолчанию через неделю")
        XCTAssertNil(rules(rows, role: .client, hidden: ["nb-l"]).rebook(me.space.clients[0]))
    }

    func testDecisionsGroupedByClient() {
        let r = rules([profile(), client("c1", "Анна", ["every": 0]), client("c2", "Борис", ["pkgs": [["id": "p", "n": 5, "at": "2026-12-20", "paid": false]]]),
                       session("r2", iso(14, 10), ["status": "pending", "wait": "coach"], cid: "c2"),
                       session("r1", iso(15, 10), ["status": "pending", "wait": "coach"]),
                       session("x", iso(16, 10), ["status": "cancelled", "was": "confirmed"]),
                       session("p1", iso(10, 10))])
        let d = r.decisions()
        XCTAssertEqual(d.map(\.client.id), ["c2", "c1"])
        XCTAssertEqual(d[0].items.map(\.id), ["request-r2", "package-p"])
        XCTAssertEqual(d[1].items.map(\.id), ["request-r1", "cancelled-x", "ask-p1"])
    }

    // MARK: действия клиента

    func testClientActions() {
        let intake: JSONValue = ["on": true, "questions": [["id": "q1", "text": "?"]]]
        let r = rules([profile(intake: intake), client("c1", "Анна", ["rq": iso(10, 9)]),
                       session("near", iso(12, 10)), session("near2", iso(12, 12)),
                       session("offer", iso(15, 10), ["status": "pending", "wait": "client"])], role: .client)
        let c = r.space.clients[0]
        XCTAssertEqual(r.clientNext(c)?.id, "near")
        XCTAssertEqual(r.clientActions(c).map(\.id), ["intake", "offer-offer", "visit-near2", "review"])
    }

    func testReviewRequestAnsweredOrHidden() {
        let asked = client("c1", "Анна", ["rq": iso(10, 9)])
        func ids(_ at: JSONValue?, hidden: Set<String> = []) -> [String] {
            let review = at.map { [row("rv-c1", "fb", ["cid": "c1", "sid": nil, "stars": 5, "at": $0])] } ?? []
            let r = rules([profile(), asked] + review, role: .client, hidden: hidden)
            return r.clientActions(r.space.clients[0]).map(\.id)
        }
        XCTAssertEqual(ids(nil), ["review"])
        XCTAssertEqual(ids(iso(9, 9)), ["review"], "просьба новее отзыва")
        XCTAssertEqual(ids(iso(10, 12)), [])
        XCTAssertEqual(ids(nil, hidden: ["rq-" + iso(10, 9).string!]), [])
    }

    // MARK: задания, цели, заметки

    func testTasksAndGoals() {
        let r = rules([client(), session("s1", iso(1, 10)), session("s2", iso(8, 10)),
                       row("t1", "task", ["cid": "c1", "title": "A", "sid": "s1", "ord": 1, "deadline": "2026-12-10"]),
                       row("t2", "task", ["cid": "c1", "title": "B", "sid": "s2", "ord": 2, "done": true, "doneAt": iso(9, 10)]),
                       row("t3", "task", ["cid": "c1", "title": "C", "sid": "s1", "ord": 3, "done": true, "doneAt": iso(2, 10)]),
                       row("t4", "task", ["cid": "c1", "title": "D", "sid": nil, "ord": 4]),
                       row("t5", "task", ["cid": "c1", "title": "E", "ord": 5]),
                       row("t6", "task", ["cid": "c1", "title": "F", "ord": 6, "deleted": iso(9, 9)]),
                       row("g1", "goal", ["cid": "c1", "title": "Г1", "status": "done", "ord": 1]),
                       row("g2", "goal", ["cid": "c1", "title": "Г2", "status": "active", "ord": 2]),
                       row("g3", "goal", ["cid": "c1", "title": "Г3", "status": "active", "arch": iso(9, 9), "ord": 3])])
        XCTAssertEqual(r.openTasks(of: "c1").map(\.id), ["t1", "t4", "t5"])
        XCTAssertEqual(r.recentlyDone(of: "c1").map(\.id), ["t2", "t3"])
        XCTAssertEqual(r.currentTasks(of: "c1").map(\.id), ["t1", "t2", "t4", "t5"])
        XCTAssertEqual(r.space.tasks.first { $0.id == "t5" }?.sessionId, "s2", "старое задание без sid: к последней сессии")
        XCTAssertEqual(r.bySession(r.openTasks(of: "c1")).map(\.title), ["После сессии 8 дек", "После сессии 1 дек", "До первой сессии"])
        XCTAssertEqual(r.space.trash.map(\.id), ["t6"])
        XCTAssertEqual(r.goals(of: "c1").map(\.id), ["g2", "g1"])
        XCTAssertEqual(r.deadline("2026-12-10", done: false), .init(text: "просрочено, 10 дек", overdue: true))
        XCTAssertEqual(r.deadline("2026-12-10", done: true), .init(text: "до 10 дек", overdue: false))
        XCTAssertEqual(r.stats(of: "c1"), .init(sessions: 2, minutes: 120, goals: 3, goalsDone: 1, tasks: 5, tasksDone: 2))
    }

    func testNotesForCoach() {
        let r = rules([client(), session("s", iso(8, 10)),
                       row("n-s", "note", ["cid": "c1", "sid": "s", "text": "Моё", "at": iso(8, 12)]),
                       row("nc-c1", "note", ["cid": "c1", "text": "О ней", "at": iso(1, 12)]),
                       row("sn-s", "snote", ["cid": "c1", "sid": "s", "draft": "Черновик", "text": "Отправлено", "sentAt": iso(8, 13), "at": iso(8, 13)]),
                       row("cs-s", "csnote", ["cid": "c1", "sid": "s", "draft": "", "text": "От клиента", "sentAt": iso(9, 13)]),
                       row("f", "note", ["cid": "c1", "title": "Идея", "text": "", "at": iso(10, 13)]),
                       row("e", "note", ["cid": "c1", "title": "", "text": "  ", "at": iso(10, 14)]),
                       row("other", "note", ["title": "Общая", "at": iso(10, 15)])])
        XCTAssertEqual(r.noteEntries(of: "c1").map(\.label),
                       ["Свободная", "Сессия 8 дек · от клиента", "Сессия 8 дек · для клиента", "Сессия 8 дек · для себя", "О клиенте"])
        XCTAssertEqual(r.noteEntries(of: "c1")[2].text, "Черновик")
        XCTAssertEqual(r.space.about("c1")?.text, "О ней")
    }

    func testDiaryCoachSeesOnlyShared() {
        let rows = [client(), row("a", "diary", ["cid": "c1", "day": "2026-12-10", "mood": 4, "shared": true]),
                    row("b", "diary", ["cid": "c1", "day": "2026-12-11", "text": "Моё", "shared": false])]
        XCTAssertEqual(rules(rows).diary(of: "c1").map(\.day), ["2026-12-10"])
        XCTAssertEqual(rules(rows, role: .client).diary(of: "c1").count, 2)
        XCTAssertEqual(rules(rows).diaryDay("2026-12-10"), "Вчера")
        XCTAssertEqual(rules(rows).diaryDay("2026-12-11"), "Сегодня")
        XCTAssertEqual(rules(rows).diaryDay("2026-12-01"), "Вт, 1 декабря")
    }
}
