import XCTest
import CoreGraphics
import ImageIO
import UniformTypeIdentifiers
@testable import Core

/// Задания, шаги и большие цели: правила и то, что уходит на сервер.
final class TaskTests: XCTestCase {
    private let h = RulesTests()
    private var now: Date { h.now }

    private func task(_ id: String, _ extra: [String: JSONValue?] = [:]) -> Row {
        h.row(id, "task", (["cid": "c1", "title": .string(id), "done": false, "sid": nil, "ord": 1] as JSONValue).setting(extra))
    }
    private func goal(_ id: String, _ extra: [String: JSONValue?] = [:]) -> Row {
        h.row(id, "goal", (["cid": "c1", "title": .string(id), "status": "active", "marks": [], "ord": 1] as JSONValue).setting(extra))
    }
    private func steps(_ done: Bool...) -> JSONValue {
        .array(done.enumerated().map { ["id": .string("s\($0)"), "t": .string("Шаг \($0)"), "done": .bool($1), "by": "coach"] })
    }
    private func data(_ c: Change) -> JSONValue {
        if case .put(_, _, let d) = c { return d }
        return .null
    }

    // MARK: сессия задания

    func testSessionBeforeMoment() {
        let r = h.rules([h.client(), h.session("s1", h.iso(1, 10)), h.session("s2", h.iso(8, 10)),
                         h.session("pending", h.iso(9, 10), ["status": "pending"]), h.session("next", h.iso(15, 10))])
        XCTAssertNil(r.session(of: "c1", before: RulesTests.at(1, 10, 30)), "сессия ещё идёт")
        XCTAssertEqual(r.session(of: "c1", before: RulesTests.at(1, 11))?.id, "s1")
        XCTAssertEqual(r.session(of: "c1", before: now)?.id, "s2")
    }

    func testOldTasksGetSessionHeldBeforeCreation() {
        let created = JSONValue.number(RulesTests.at(3, 12).timeIntervalSince1970 * 1000)
        let r = h.rules([h.client(), h.session("s1", h.iso(1, 10)), h.session("s2", h.iso(8, 10)),
                         h.row("t", "task", ["cid": "c1", "title": "t", "ord": created]),
                         h.row("d", "task", ["cid": "c1", "title": "d", "ord": created, "deleted": h.iso(9, 9)]),
                         task("none", ["sid": .null])])
        XCTAssertEqual(r.space.task("t")?.sessionId, "s1")
        XCTAssertEqual(r.space.trash.first?.sessionId, "s1")
        XCTAssertNil(r.space.task("none")?.sessionId, "явное «до первой сессии» не трогаем")
    }

    func testDeletedSessionCountsAsBeforeFirst() {
        let r = h.rules([h.client(), h.session("s1", h.iso(1, 10)), task("a", ["sid": "gone"]), task("b"), task("c", ["sid": "s1"])])
        XCTAssertEqual(r.bySession(r.space.tasks).map { $0.tasks.map(\.id) }, [["c"], ["a", "b"]])
        XCTAssertEqual(r.progress(of: "c1", session: "").all, 2)
    }

    // MARK: проценты

    func testPercents() {
        let r = h.rules([h.client(), h.session("s1", h.iso(1, 10)),
                         task("a", ["sid": "s1", "done": true, "steps": steps(true, true, false)]),
                         task("b", ["sid": "s1", "steps": steps(false, false, true)]),
                         task("c", ["sid": "s1", "done": true])])
        XCTAssertEqual(r.space.task("a")?.stepsPercent, 67)
        XCTAssertEqual(r.space.task("b")?.stepsPercent, 33)
        XCTAssertEqual(r.space.task("c")?.stepsPercent, 0)
        XCTAssertEqual(r.progress(of: "c1", session: "s1").percent, 67)
        XCTAssertFalse(r.progress(of: "c1", session: "s1").isFull)
        XCTAssertFalse(r.progress(of: "c1", session: "нет").isFull)
    }

    func testStepsPreview() {
        func ids(_ s: JSONValue) -> [String] { h.rules([h.client(), task("a", ["steps": s])]).space.tasks[0].stepsPreview().map(\.id) }
        XCTAssertEqual(ids(steps(true, false, false, false)).count, 4, "четыре шага видны все")
        XCTAssertEqual(ids(steps(true, false, true, false, false, false)), ["s1", "s3", "s4"])
        XCTAssertEqual(ids(steps(true, true, true, true, true)), ["s0", "s1", "s2"])
    }

    // MARK: списки

    func testTickedTaskStaysUntilScreenChanges() {
        let space = h.rules([h.client(), task("a"), task("b", ["done": true, "doneAt": h.iso(9, 9)])]).space
        let before = Rules(space, now: now)
        XCTAssertEqual(before.openTasks(of: "c1").map(\.id), ["a"])
        let after = Rules(space, now: now, keep: ["b": true, "a": false])
        XCTAssertEqual(after.openTasks(of: "c1").map(\.id), ["b"], "b отметили здесь, a открыли здесь же")
        XCTAssertEqual(after.recentlyDone(of: "c1").map(\.id), ["a"])
    }

    func testOrderInGroup() {
        let r = h.rules([h.client(), task("late", ["deadline": "2026-12-20"]), task("none2", ["ord": 5]), task("none1", ["ord": 2]),
                         task("soon", ["deadline": "2026-12-12", "ord": 9]),
                         task("d1", ["done": true, "doneAt": h.iso(2, 9)]), task("d2", ["done": true, "doneAt": h.iso(3, 9)])])
        XCTAssertEqual(r.ordered(r.space.tasks).map(\.id), ["soon", "late", "none1", "none2", "d2", "d1"])
    }

    func testTreeUnderGoal() {
        let r = h.rules([h.client(), goal("g")] + (1...4).map { task("t\($0)", ["goal": "g", "ord": .number(Double($0))]) }
                        + [task("d", ["goal": "g", "done": true])])
        let tasks = r.tasks(of: r.space.goals[0])
        XCTAssertEqual(r.tree(tasks, expanded: false), .init(shown: tasks.filter { ["t1", "t2", "t3"].contains($0.id) }, more: "ещё 2", canCollapse: false))
        XCTAssertEqual(r.tree(tasks, expanded: true).shown.map(\.id), ["t1", "t2", "t3", "t4", "d"])
        XCTAssertTrue(r.tree(tasks, expanded: true).canCollapse)
        let few = tasks.filter { $0.id == "t1" || $0.id == "d" }
        XCTAssertEqual(r.tree(few, expanded: false).more, "ещё 1 выполненное")
    }

    func testTasksWithoutGoalIncludeArchivedGoal() {
        let r = h.rules([h.client(), goal("g"), goal("arch", ["arch": h.iso(9, 9)]),
                         task("a", ["goal": "g"]), task("b", ["goal": "arch"]), task("c"), task("d", ["goal": "deleted"])])
        XCTAssertEqual(r.tasksWithoutGoal(of: "c1").map(\.id), ["b", "c", "d"])
    }

    // MARK: отметки

    func testDoneKeepsDateWhenUnticked() {
        var t = TaskItem(title: "Т", clientId: "c1", by: .coach, sessionId: "s1", now: now)
        t.setDone(true, by: .client, now: now)
        XCTAssertEqual(data(t.change)["doneBy"], "client")
        t.setDone(false, by: .coach, now: now.addingTimeInterval(60))
        let d = data(t.change)
        XCTAssertEqual(d["done"], false)
        XCTAssertEqual(d["doneAt"], .string(DateParse.string(now.addingTimeInterval(60))), "по дате сервер видит, что снятие новее")
        XCTAssertEqual(d["doneBy"], .null)
        XCTAssertEqual(d["sid"], "s1")
        XCTAssertEqual(d["by"], "coach")
    }

    func testStepsFinishAndReopenTask() {
        var t = h.rules([h.client(), task("a", ["steps": steps(true, false)])]).space.tasks[0]
        XCTAssertTrue(t.toggleStep("s1", by: .client, now: now))
        XCTAssertTrue(t.done)
        XCTAssertEqual(data(t.change)["stepsAt"], .string(DateParse.string(now)))
        XCTAssertFalse(t.toggleStep("s0", by: .client, now: now))
        XCTAssertFalse(t.done, "сняли шаг, задание снова открыто")
        XCTAssertTrue(t.removeStep("s0", by: .client, now: now), "остались только готовые шаги")
        XCTAssertTrue(t.done)
        t.addStep(" ещё", by: .coach, now: now)
        XCTAssertFalse(t.done, "новый шаг открывает задание")
        XCTAssertEqual(data(t.change)["steps"]?.array?.last?["by"], "coach")
        XCTAssertFalse(t.removeStep("s1", by: .client, now: now))
    }

    func testRemovingLastStepLeavesMark() {
        var t = h.rules([h.client(), task("a", ["done": true, "steps": steps(true)])]).space.tasks[0]
        t.removeStep("s0", by: .coach, now: now)
        XCTAssertTrue(t.done)
        XCTAssertEqual(data(t.change)["steps"], [])
    }

    // MARK: поздравление

    func testCompletionOnceForSameSet() {
        let rows = [h.client(), h.session("s1", h.iso(5, 10)), task("b", ["sid": "s1", "done": true]), task("a", ["sid": "s1"]), task("x")]
        func after(_ role: Role) -> Rules.Completion? {
            let r = h.rules(rows, role: role)
            var t = r.space.task("a")!
            t.setDone(true, by: role)
            return r.completion(after: t)
        }
        let client = after(.client), coach = after(.coach)
        XCTAssertEqual(client?.key, "client:c1:s1")
        XCTAssertEqual(client?.signature, "a,b")
        XCTAssertEqual(client?.title, "Все задания к сессии 5 дек выполнены!")
        XCTAssertEqual(client?.text, "Все 2 задания готовы. Коуч увидит это в вашей карточке.")
        XCTAssertEqual(coach?.key, "coach:c1:s1")
        XCTAssertEqual(coach?.title, "Анна: все задания к сессии 5 дек выполнены!")
        let r = h.rules(rows)
        XCTAssertNil(r.completion(after: r.space.task("a")!), "ещё не всё")
        XCTAssertNil(r.completion(after: r.space.task("x")!))
    }

    @MainActor func testCabinetCelebratesOnceAndKeepsPlace() {
        var rows = [h.client(), h.session("s1", h.iso(5, 10)), task("a", ["sid": "s1", "steps": steps(true, false)])]
        let c = Cabinet(account: Account(role: .client, code: "c", clientId: "c1", name: "Анна"))
        func load() { c.snapshot = .from(rows: rows, role: .client, clientId: "c1") }
        var stored: [[String: String]] = []
        c.actions.send = {
            rows = rows.applying($0)
            load()
        }
        c.actions.storeCelebrated = { stored.append($0) }
        load()
        c.toggleStep("s1", of: "a")
        XCTAssertEqual(c.snapshot.task("a")?.done, true)
        XCTAssertNil(c.notice, "о наборе сессии скажет большое поздравление")
        XCTAssertEqual(c.rules.openTasks(of: "c1").map(\.id), ["a"], "остаётся на месте")
        c.toggleStep("s1", of: "a")
        c.toggleStep("s1", of: "a")
        XCTAssertEqual(c.notice?.text, "🎉 Все шаги готовы, задание выполнено", "набор уже поздравляли")
        c.setDone("a", false)
        c.setDone("a", true)
        XCTAssertEqual(stored, [["client:c1:s1": "a"]], "с тем же набором поздравляем один раз")
        c.forgetKept()
        XCTAssertEqual(c.rules.openTasks(of: "c1"), [])
        c.delete(c.snapshot.task("a")!)
        XCTAssertEqual(c.snapshot.tasks, [])
        c.undo(c.notice!)
        XCTAssertEqual(c.snapshot.task("a")?.done, true, "вернулось с галочкой")
    }

    func testServerDatesWithMicroseconds() {
        let r = h.rules([h.client(), task("a", ["done": true, "doneAt": "2026-12-09T09:00:00.123456+00:00"]), goal("g", ["arch": "2026-12-09T09:00:00.12345+00:00"])])
        XCTAssertNotNil(r.space.task("a")?.doneAt)
        XCTAssertNotEqual(r.space.goals[0].archivedAt, .distantPast)
    }

    // MARK: корзина

    func testTrashShowsOwnAndExpires() {
        let rows = [h.client(), task("coach", ["deleted": h.iso(10, 9)]), task("client", ["by": "client", "deleted": h.iso(11, 9)]),
                    task("old", ["deleted": h.iso(1, 9, month: 11)]), task("broken", ["deleted": "да"])]
        let r = h.rules(rows)
        XCTAssertEqual(r.trash(of: "c1").map(\.id), ["coach", "old", "broken"])
        XCTAssertEqual(r.trashDaysLeft(r.trash(of: "c1")[0]), 29)
        XCTAssertEqual(r.expiredTrash().map(\.id), ["old"])
        XCTAssertEqual(h.rules(rows, role: .client).trash(of: "c1").map(\.id), ["client"])
        XCTAssertEqual(h.rules(rows, role: .client).expiredTrash(), [])
    }

    // MARK: цели

    func testGoalsOrderArchiveAndChoices() {
        let r = h.rules([h.client(), goal("done", ["status": "done"]), goal("paused", ["status": "paused"]), goal("b", ["ord": 3]), goal("a", ["ord": 2]),
                         goal("arch1", ["arch": h.iso(5, 9)]), goal("arch2", ["arch": h.iso(6, 9)])])
        XCTAssertEqual(r.goals(of: "c1").map(\.id), ["a", "b", "paused", "done"])
        XCTAssertEqual(r.archivedGoals(of: "c1").map(\.id), ["arch2", "arch1"])
        XCTAssertEqual(r.activeGoals(of: "c1"), 2)
        XCTAssertEqual(r.goalChoices(for: "c1").map(\.id), ["a", "b", "paused"])
        XCTAssertEqual(Set(r.goalChoices(for: "c1", current: "arch1").map(\.id)), ["a", "b", "paused", "arch1"])
        XCTAssertTrue(r.goalChoices(for: "c1", current: "done").contains { $0.id == "done" })
    }

    func testSecondMarkOfDayReplacesFirst() {
        var g = Goal(title: "Ц", clientId: "c1", now: now)
        g.addMark(4, sessionId: "s1", by: .client, now: RulesTests.at(10, 9))
        g.addMark(5, sessionId: "s1", by: .client, now: RulesTests.at(11, 9))
        g.addMark(17, sessionId: nil, by: .coach, now: RulesTests.at(11, 20))
        XCTAssertEqual(g.marks.map(\.value), [4, 10])
        let d = data(g.change)
        XCTAssertEqual(d["marks"]?.array?.last, ["at": h.iso(11, 20), "v": 10, "sid": nil, "by": "coach"])
        XCTAssertEqual(d["marksAt"], h.iso(11, 20))
    }

    func testGoalStatusSummaryAndArchive() {
        var g = Goal(title: "Ц", clientId: "c1", now: now)
        g.setStatus(.done, by: .client, now: now)
        XCTAssertEqual(g.doneAt, now)
        g.setStatus(.active, by: .coach, now: now)
        XCTAssertNil(g.doneAt)
        g.setSummary(String(repeating: "я", count: 2500), now: now)
        g.setArchived(true, by: .client, now: now)
        var d = data(g.change)
        XCTAssertEqual(d["refl"]?.string?.count, 2000)
        XCTAssertEqual(d["reflAt"], .string(DateParse.string(now)))
        XCTAssertEqual(d["arch"], d["archAt"])
        XCTAssertEqual(d["archBy"], "client")
        g.setArchived(false, by: .client, now: now)
        d = data(g.change)
        XCTAssertEqual(d["arch"], .null)
        XCTAssertNotEqual(d["archAt"], .null)
    }

    func testDeletingGoalFreesItsTasks() {
        let r = h.rules([h.client(), goal("g"), task("a", ["goal": "g"]), task("b", ["goal": "g", "deleted": h.iso(9, 9)]), task("c")])
        let changes = Action.delete(r.space.goals[0], in: r.space)
        XCTAssertEqual(changes.map(\.rowId), ["a", "b", "g"])
        XCTAssertEqual(data(changes[0])["goal"], .null)
        XCTAssertEqual(changes.last, .delete(id: "g"))
    }

    func testChartLabelsDoNotCollide() {
        func mark(_ day: Int, _ v: Int) -> GoalMark { GoalMark(v, at: RulesTests.at(day, 12), sessionId: nil, by: .client) }
        XCTAssertEqual(MarkChartLayout([mark(1, 5)]).points.map(\.x), [0.5])
        let p = MarkChartLayout([mark(1, 3), mark(2, 4), mark(10, 5), mark(11, 7)]).points
        XCTAssertEqual(p.map(\.label), ["1 дек", nil, nil, "11 дек"], "последняя дата важнее соседней")
        XCTAssertEqual(p.first?.x, 0.06)
        XCTAssertEqual(p.last?.x, 0.94)
        XCTAssertEqual(MarkChartLayout([]).points, [])
    }

    // MARK: фото

    func testPhotoIsScaledLikeOnWeb() throws {
        let c = CGContext(data: nil, width: 3000, height: 1500, bitsPerComponent: 8, bytesPerRow: 0,
                          space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
        let out = NSMutableData()
        let d = CGImageDestinationCreateWithData(out, UTType.png.identifier as CFString, 1, nil)!
        CGImageDestinationAddImage(d, c.makeImage()!, nil)
        CGImageDestinationFinalize(d)
        let ready = try XCTUnwrap(PhotoData.prepare(out as Data))
        XCTAssertEqual([ready.full.width, ready.full.height, ready.thumbnail.width, ready.thumbnail.height], [1280, 640, 240, 120])
        XCTAssertTrue(ready.full.url.hasPrefix("data:image/jpeg;base64,"))
        XCTAssertLessThanOrEqual(ready.full.url.count, 600_000)
        XCTAssertEqual(PhotoData.image(ready.thumbnail.url)?.width, 240)
        XCTAssertNil(PhotoData.prepare(Data("нет".utf8)))

        let t = TaskItem(title: "Т", clientId: "c1", by: .coach)
        let change = TaskPhoto.upload(ready.full, thumbnail: ready.thumbnail, to: t, by: .client, now: now)
        XCTAssertEqual(data(change)["tid"], .string(t.id))
        let shown = TaskPhoto(row: Row(id: change.rowId, kind: "img", data: data(change)))
        XCTAssertEqual(shown?.by, .client)
        XCTAssertEqual(shown?.thumbnail, ready.thumbnail.url)
    }
}
