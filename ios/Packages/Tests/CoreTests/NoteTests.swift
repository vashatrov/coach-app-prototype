import XCTest
@testable import Core

/// Заметки, дневник, отзывы и анкета. «Сейчас» для правил пятница 11 декабря 2026, 12:00.
@MainActor
final class NoteTests: XCTestCase {
    private let h = RulesTests()
    private let on: JSONValue = ["on": true, "questions": [["id": "q1", "text": "Запрос?", "hint": "x"], ["id": "q2", "text": "Итог?"]]]

    /// Кабинет, который применяет записи к своим строкам, как телефон до ответа сервера.
    private final class Box {
        var rows: [Row] = []
        var sent: [Change] = []
    }
    private func cabinet(_ rows: [Row], _ role: Role) -> (Cabinet, Box) {
        let c = Cabinet(account: Account(role: role, code: "c", clientId: role == .client ? "c1" : nil, name: "Имя"))
        let box = Box()
        let now = h.now
        func load() { c.snapshot = .from(rows: box.rows, role: role, clientId: "c1", now: now) }
        box.rows = rows
        c.now = now
        c.actions.send = {
            box.sent += $0
            box.rows = box.rows.applying($0)
            load()
        }
        load()
        return (c, box)
    }
    private func data(_ box: Box, _ id: String) -> JSONValue? { box.rows.first { $0.id == id }?.data }
    private var base: [Row] { [h.client(), h.profile(), h.session("s", h.iso(8, 10)), h.session("f", h.iso(14, 10))] }

    // MARK: заметки к сессии

    func testSessionNoteShareEditRevoke() {
        for role in [Role.coach, .client] {
            let (c, box) = cabinet(base, role)
            let id = (role == .coach ? "sn-" : "cs-") + "s"
            c.saveNote("Итоги", to: "s", shared: true)
            XCTAssertEqual(data(box, id)?["draft"], "Итоги")
            XCTAssertEqual(data(box, id)?["text"], "", "черновик другой стороне не уходит")
            XCTAssertEqual(data(box, id)?["sentAt"], .null)
            c.shareNote("Итоги", to: "s")
            XCTAssertEqual(data(box, id)?["text"], "Итоги")
            XCTAssertEqual(c.notice?.text, role == .coach ? "Заметка отправлена клиенту" : "Заметка отправлена коучу")
            c.saveNote("Итоги и план", to: "s", shared: true)
            let n = c.snapshot.note(.session(shared: true, by: role), session: "s")
            XCTAssertEqual(n?.hasUnsentEdits, true)
            XCTAssertEqual(data(box, id)?["text"], "Итоги", "правки видны только после отправки")
            c.shareNote("Итоги и план", to: "s")
            XCTAssertEqual(c.notice?.text, "Изменения отправлены")
            c.revoke(note: id)
            XCTAssertEqual(data(box, id)?["text"], "")
            XCTAssertEqual(data(box, id)?["sentAt"], .null)
            XCTAssertEqual(data(box, id)?["draft"], "Итоги и план")
            let count = box.sent.count
            c.shareNote("  ", to: "s")
            XCTAssertEqual(box.sent.count, count, "пустую не отправляем")
        }
    }

    func testOwnSessionNoteIsPrivate() {
        let (c, box) = cabinet(base, .client)
        c.saveNote("Для меня", to: "s", shared: false)
        XCTAssertEqual(box.rows.last?.kind, "pnote")
        XCTAssertEqual(box.rows.last?.id, "pn-s")
        XCTAssertEqual(c.snapshot.note(.clientSession, session: "s")?.isShared, false)
        XCTAssertEqual(c.rules.noteEntries().map(\.label), ["Сессия 8 дек · для себя"])
    }

    func testReactionTouchesOnlyReactions() {
        let sn = h.row("sn-s", "snote", ["cid": "c1", "sid": "s", "text": "План", "sentAt": h.iso(8, 12), "rx": [], "x": 1])
        let (c, box) = cabinet(base + [sn], .client)
        c.react(toNote: "sn-s", "👍")
        XCTAssertEqual(data(box, "sn-s"), sn.data?.setting(["rx": ["👍"]]))
        c.react(toNote: "sn-s", "👍")
        XCTAssertEqual(data(box, "sn-s")?["rx"], [])

        let pn = h.row("a", "pnote", ["cid": "c1", "sid": "s", "shTitle": "Т", "shText": "Мысль", "sentAt": h.iso(8, 12), "rx": []])
        let (k, coach) = cabinet(base + [pn], .coach)
        k.react(toNote: "a", "💡")
        XCTAssertEqual(data(coach, "a"), pn.data?.setting(["rx": ["💡"]]))
        k.react(toComment: "f", "🙏")
        XCTAssertEqual(data(coach, "f")?["crx"], ["🙏"])
    }

    // MARK: раздел «Заметки»

    func testFreeNoteLifecycle() throws {
        let (c, box) = cabinet(base, .client)
        var n = Note.free(by: .client, clientId: "c1", id: "n1")
        c.saveFree(n)
        XCTAssertTrue(box.sent.isEmpty, "пустую заметку не создаём")
        n.title = "Идея"
        c.saveFree(n)
        XCTAssertEqual(data(box, "n1")?["sentAt"], .null)
        XCTAssertEqual(c.rules.noteEntries().first?.label, "Свободная")
        c.shareFree(try XCTUnwrap(c.snapshot.notes.first))
        XCTAssertEqual(data(box, "n1")?["sentAt"], .null, "без сессии поделиться нельзя")

        n = try XCTUnwrap(c.snapshot.notes.first)
        n.bind(to: "s")
        c.saveFree(n)
        c.shareFree(try XCTUnwrap(c.snapshot.notes.first))
        XCTAssertEqual(data(box, "n1")?["shTitle"], "Идея")
        XCTAssertNotNil(data(box, "n1")?["sentAt"]?.string)
        XCTAssertEqual(c.rules.linkedNotes(to: "s").map(\.id), ["n1"])

        n = try XCTUnwrap(c.snapshot.notes.first)
        n.title = "Идея 2"
        c.saveFree(n)
        XCTAssertEqual(c.snapshot.notes.first?.hasUnsentEdits, true, "правка заголовка тоже правка")
        XCTAssertEqual(data(box, "n1")?["shTitle"], "Идея")

        n = try XCTUnwrap(c.snapshot.notes.first)
        n.bind(to: nil)
        c.saveFree(n)
        XCTAssertEqual(data(box, "n1")?["sentAt"], .null)
        XCTAssertEqual(data(box, "n1")?["shTitle"], "")
        XCTAssertEqual(c.notice?.text, "Заметка отвязана от сессии, коуч её больше не видит")
        c.deleteNote("n1")
        XCTAssertTrue(c.snapshot.notes.isEmpty)
    }

    func testNoteOfDeletedSessionIsUnbound() throws {
        let (c, box) = cabinet([h.client(), h.profile(), h.row("n1", "pnote", ["cid": "c1", "sid": "gone", "text": "А", "title": "",
                                                                               "sentAt": h.iso(8, 12), "shText": "А"])], .client)
        var n = try XCTUnwrap(c.snapshot.notes.first)
        n.text = "Б"
        c.saveFree(n)
        XCTAssertEqual(data(box, "n1")?["sid"], .null, "иначе сервер не примет запись")
        XCTAssertEqual(data(box, "n1")?["sentAt"], .null)
    }

    private var notes: [Row] {
        [h.client("c2", "Борис"), h.session("b", h.iso(9, 10), cid: "c2"),
         h.row("n-s", "note", ["cid": "c1", "sid": "s", "text": "Моё", "at": h.iso(8, 12)]),
         h.row("cs-b", "csnote", ["cid": "c2", "sid": "b", "text": "Вопрос", "sentAt": h.iso(10, 12)]),
         h.row("p", "pnote", ["cid": "c1", "sid": "s", "shTitle": "Мысль", "shText": "Текст", "sentAt": h.iso(9, 12)]),
         h.row("f1", "note", ["title": "Упражнение", "text": "Колесо", "at": h.iso(7, 12)]),
         h.row("nc-c1", "note", ["cid": "c1", "text": "Дочь Маша", "at": h.iso(6, 12)])]
    }

    func testCoachFiltersSearchAndGroups() {
        let r = h.rules(base + notes)
        XCTAssertEqual(r.noteEntries(.all).map(\.id), ["cs-b", "p", "n-s", "f1", "nc-c1"])
        XCTAssertEqual(r.noteEntries(.sessions).map(\.id), ["cs-b", "p", "n-s"])
        XCTAssertEqual(r.noteEntries(.free).map(\.id), ["f1", "nc-c1"])
        XCTAssertEqual(r.noteEntries(.other).map(\.id), ["cs-b", "p"])
        XCTAssertEqual(r.noteEntries(.all, query: "маша").map(\.id), ["nc-c1"])
        XCTAssertEqual(r.noteEntries(.all, query: "борис").map(\.id), ["cs-b"])
        XCTAssertEqual(r.grouped(r.noteEntries(.all)).map(\.title), ["Борис", "Анна Тестова", "Общие"])
        XCTAssertEqual(r.sharedNotes(to: "s").map(\.id), ["p"])
        XCTAssertEqual(r.noteEntries().first { $0.id == "nc-c1" }?.place, .about("c1"))
        XCTAssertEqual(r.noteEntries().first { $0.id == "p" }?.headline, "Мысль")
        XCTAssertEqual(r.noteEntries().first { $0.id == "n-s" }?.preview, "")
    }

    func testClientSeesCoachNoteOnlyWhenSent() {
        func labels(_ sent: JSONValue) -> [String] {
            h.rules(base + [h.row("sn-s", "snote", ["cid": "c1", "sid": "s", "text": "План", "sentAt": sent]),
                            h.row("cs-s", "csnote", ["cid": "c1", "sid": "s", "draft": "Черновик", "text": "", "sentAt": nil])], role: .client)
                .noteEntries().map(\.label)
        }
        XCTAssertEqual(labels(h.iso(8, 12)), ["Сессия 8 дек · от коуча", "Сессия 8 дек · для коуча"])
        XCTAssertEqual(labels(.null), ["Сессия 8 дек · для коуча"])
    }

    // MARK: дневник

    func testDiaryEntryPerDay() {
        let (c, box) = cabinet(base, .client)
        c.setMood(4, day: "2026-12-11")
        XCTAssertEqual(box.rows.last?.id, "dy-c1-2026-12-11")
        XCTAssertEqual(data(box, "dy-c1-2026-12-11")?["shared"], false, "по умолчанию видит только клиент")
        c.setDiary("Запись", day: "2026-12-11")
        c.setMood(4, day: "2026-12-11")
        XCTAssertEqual(data(box, "dy-c1-2026-12-11")?["mood"], .null, "повторное нажатие снимает отметку")
        XCTAssertEqual(data(box, "dy-c1-2026-12-11")?["text"], "Запись")
        c.setDiary(String(repeating: "я", count: 6000), day: "2026-12-11")
        XCTAssertEqual(c.snapshot.diary.first?.text.count, 5000)
        c.setDiaryShared(true, day: "2026-12-11")
        XCTAssertEqual(c.notice?.text, "Коуч увидит эту запись")
        XCTAssertEqual(c.rules.diary(of: "c1").count, 1)
        c.deleteDiary("2026-12-11")
        XCTAssertTrue(c.rules.diary(of: "c1").isEmpty)
        XCTAssertEqual(c.notice?.undo.count, 1)
    }

    func testMoodDaysHidePrivateFromCoach() {
        let rows = base + [h.row("a", "diary", ["cid": "c1", "day": "2026-12-11", "mood": 5, "shared": false]),
                           h.row("b", "diary", ["cid": "c1", "day": "2026-11-28", "mood": 2, "shared": true]),
                           h.row("c", "diary", ["cid": "c1", "day": "2026-11-27", "mood": 1, "shared": true])]
        let client = h.rules(rows, role: .client).moodDays(of: "c1"), coach = h.rules(rows).moodDays(of: "c1")
        XCTAssertEqual(client.count, 14)
        XCTAssertEqual(client.first, .init(id: "2026-11-28", number: 28, mood: 2))
        XCTAssertEqual(client.last?.mood, 5)
        XCTAssertNil(coach.last?.mood ?? nil)
        XCTAssertEqual(coach.first?.mood, 2)
    }

    func testEmptySharedDayIsNotAnEvent() {
        let facts = Feed.facts(.from(rows: base + [h.row("a", "diary", ["cid": "c1", "day": "2026-12-11", "text": " ", "shared": true])],
                                     role: .coach, clientId: nil, now: h.now))
        XCTAssertFalse(facts.keys.contains { $0.hasPrefix("dy:") })
    }

    // MARK: отзывы

    func testReviewRequestAnswerUpdate() throws {
        let (coach, box) = cabinet(base, .coach)
        coach.askReview("c1")
        XCTAssertEqual(coach.notice?.text, "Запрос отправлен. Анна увидит его на главной")
        XCTAssertEqual(coach.rules.reviewsAwaited().map(\.id), ["c1"])

        let (c, mine) = cabinet(box.rows, .client)
        let me = try XCTUnwrap(c.me)
        XCTAssertTrue(c.rules.reviewDue(me))
        XCTAssertFalse(c.sendReview(.init(text: "Без звёзд")))
        XCTAssertTrue(mine.sent.isEmpty)
        XCTAssertTrue(c.sendReview(.init(stars: 5, text: " Спасибо ", publishable: true), now: Date().addingTimeInterval(1)))
        XCTAssertEqual(data(mine, "rv-c1")?["text"], "Спасибо")
        XCTAssertEqual(data(mine, "rv-c1")?["sid"], .null)
        XCTAssertFalse(c.rules.reviewDue(me), "просьба пропадает сразу, не дожидаясь сервера")

        let (again, _) = cabinet(mine.rows, .coach)
        XCTAssertFalse(again.rules.reviewPending(try XCTUnwrap(again.snapshot.client("c1"))))
        XCTAssertEqual(again.rules.reviews().count, 1)
        again.askReview("c1")
        XCTAssertEqual(again.notice?.text, "Просьба обновить отзыв отправлена")
        again.cancelReviewRequest("c1")
        XCTAssertNil(again.snapshot.client("c1")?.reviewRequestedAt)
    }

    func testPostponedReviewStaysPending() throws {
        let (c, _) = cabinet([h.client("c1", "Анна", ["rq": h.iso(10, 9)]), h.profile()], .client)
        let me = try XCTUnwrap(c.me)
        c.postponeReview()
        XCTAssertFalse(c.rules.reviewDue(me))
        XCTAssertTrue(c.rules.reviewPending(me), "написать отзыв всё ещё можно")
    }

    func testAverageAndPost() {
        func rv(_ c: String, _ stars: Int, _ day: Int) -> Row {
            h.row("rv-\(c)", "fb", ["cid": .string(c), "stars": .number(Double(stars)), "text": "Отлично", "at": h.iso(day, 10)])
        }
        let r = h.rules([h.client(), h.client("c2", "Борис"), h.client("c3", "Вера"), rv("c1", 5, 3), rv("c2", 4, 5), rv("c3", 5, 4)])
        XCTAssertEqual(r.reviews().map(\.id), ["c2", "c3", "c1"])
        XCTAssertEqual(r.averageStars().map(Rules.average), "4,7")
        XCTAssertEqual(Rules.post(r.reviews()[2].review, by: r.space.clients[0]), "«Отлично»\n— Анна Тестова, 5 из 5")
        XCTAssertNil(h.rules([h.client()]).averageStars())
    }

    // MARK: анкета

    func testIntakeAnswersAndSend() throws {
        let (c, box) = cabinet([h.client(), h.profile(intake: on)], .client)
        XCTAssertTrue(c.rules.intakeDue(try XCTUnwrap(c.me)))
        c.saveAnswers(["q1": "Работа"])
        XCTAssertEqual(data(box, "in-c1")?["sent"], false)
        c.saveAnswers(["q2": "Оффер"], send: true)
        XCTAssertEqual(data(box, "in-c1")?["answers"], ["q1": "Работа", "q2": "Оффер"])
        XCTAssertFalse(c.rules.intakeDue(try XCTUnwrap(c.me)))
        c.saveAnswers(["q1": "Новая работа"])
        XCTAssertEqual(data(box, "in-c1")?["sent"], true, "правка не отзывает анкету")
        XCTAssertFalse(h.rules([h.client(), h.profile(intake: on), h.session("s", h.iso(8, 10))], role: .client).intakeDue(h.rules([h.client()]).space.clients[0]),
                       "после первой встречи анкета не нужна")
    }

    func testCoachEditsQuestions() {
        let (c, box) = cabinet([h.client(), h.profile(intake: on)], .coach)
        c.addQuestion("  ")
        XCTAssertTrue(box.sent.isEmpty)
        c.addQuestion("Третий?")
        XCTAssertEqual(c.snapshot.profile.questions.map(\.text), ["Запрос?", "Итог?", "Третий?"])
        XCTAssertEqual(data(box, "profile")?["intake"]?["questions"]?.array?.first?["hint"], "x", "незнакомые поля остаются")
        c.removeQuestion("q1")
        XCTAssertEqual(c.notice?.undoTitle, "Вернуть")
        c.resetQuestions()
        XCTAssertEqual(c.snapshot.profile.questions.map(\.id), ["q1", "q2", "q3", "q4"])
        c.rename("c1", " ")
        XCTAssertEqual(c.snapshot.clients[0].name, "Анна Тестова")
        c.rename("c1", "Анна Новая")
        XCTAssertEqual(c.snapshot.clients[0].name, "Анна Новая")
    }
}
