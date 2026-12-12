import XCTest
@testable import Core

/// Календарь и режим работы. «Сейчас» пятница 11 декабря 2026, 12:00.
final class ScheduleTests: XCTestCase {
    private let h = RulesTests()
    private func day(_ d: Int, month: Int = 12) -> String { String(format: "2026-%02d-%02d", month, d) }
    private func rules(_ rows: [Row], _ settings: [String: JSONValue?] = [:]) -> Rules { h.rules([h.client(), h.profile(settings)] + rows) }
    private func applying(_ c: [Change], to rows: [Row], _ settings: [String: JSONValue?] = [:]) -> Rules {
        let all = ([h.client(), h.profile(settings)] + rows).applying(c)
        return h.rules(all)
    }
    private func profile(_ c: Change) -> CoachProfile {
        guard case .put(let id, let kind, let data) = c else { return CoachProfile() }
        return CoachProfile(row: Row(id: id, kind: kind, data: data))
    }
    private func fails(_ text: String, line: UInt = #line, _ body: () throws -> Any?) {
        XCTAssertThrowsError(try body(), line: line) { XCTAssertEqual(($0 as? Invalid)?.text, text, line: line) }
    }

    func testLabels() {
        XCTAssertEqual(Weekday.label([0, 1, 2, 3, 4]), "Будни")
        XCTAssertEqual(Weekday.label([6, 5]), "Выходные")
        XCTAssertEqual(Weekday.label(Array(0...6)), "Каждый день")
        XCTAssertEqual(Weekday.label([0, 1, 2, 4]), "Пн–Ср, Пт")
        XCTAssertEqual(Weekday.label([0, 1, 5]), "Пн, Вт, Сб")
        XCTAssertEqual(Weekday.label([]), "Дни не выбраны")
        XCTAssertEqual(DayKey.period(day(12), day(20)), "12–20 декабря")
        XCTAssertEqual(DayKey.period(day(28), "2027-01-08"), "28 декабря – 8 января")
        XCTAssertEqual(DayKey.monday(of: day(13)), day(7))
        XCTAssertEqual(DayKey.monday(of: day(14)), day(14))
    }

    func testAgendaMergesWindowsAroundSessionAndLunch() {
        let r = rules([h.session("s", h.iso(14, 12))])
        let a = r.agenda(day(14))
        XCTAssertEqual(a.items, [
            .free(start: 600, finish: 720, starts: [600, 630, 660]),
            .session(r.space.sessions[0]),
            .free(start: 780, finish: 840, starts: [780]),
            .lunch(TimeSpan(from: "14:00", to: "15:00")),
            .free(start: 900, finish: 1200, starts: Array(stride(from: 900, through: 1140, by: 30))),
        ])
        XCTAssertFalse(a.isOff)
        XCTAssertEqual(a.load, 60)
    }

    func testAgendaOffAndFullDayStillShowsSessions() {
        let off = rules([h.session("s", h.iso(14, 12)), h.row("d", "day", ["key": .string(day(14)), "off": true, "busy": []])]).agenda(day(14))
        XCTAssertTrue(off.isOff)
        XCTAssertEqual(off.items.count, 1)
        let full = rules([h.session("s", h.iso(14, 12))], ["maxM": 60])
        XCTAssertTrue(full.agenda(day(14)).isFull)
        XCTAssertEqual(full.freeStarts(on: day(14)), [], "клиент записаться не может")
        XCTAssertTrue(full.agenda(day(14)).items.contains { if case .free = $0 { return true } else { return false } }, "коуч может превысить лимит")
        XCTAssertFalse(full.isFull(day(14), skip: "s"), "при переносе сама сессия лимит не занимает")
    }

    func testSettingsWriteOnlyWhatChanged() {
        var p = rules([]).space.profile
        p.maxMinutes = 120
        guard case .put(_, _, let d) = p.change else { return XCTFail() }
        XCTAssertEqual(d["settings"]?["maxM"]?.int, 120)
        XCTAssertEqual(d["settings"]?["week"], p.raw["settings"]?["week"])
    }

    func testSaveRuleTakesDaysFromOthers() throws {
        let p = rules([]).space.profile
        let saved = profile(try ScheduleEdit.save(WeekRule(id: "x", days: [5, 2], from: "11:00", to: "15:00", lunch: TimeSpan(from: "12:00", to: "13:00")), in: p))
        XCTAssertEqual(saved.week.map(\.days), [[0, 1, 3, 4], [2, 5]])
        XCTAssertEqual(saved.week[1].subtitle, "11:00–15:00 · перерыв 12:00–13:00")
        XCTAssertEqual(saved.week[1].id, "x")
        let all = profile(try ScheduleEdit.save(WeekRule(id: "x", days: Array(0...6), from: "11:00", to: "15:00"), in: saved))
        XCTAssertEqual(all.week.count, 1, "пустые строки убираются")
        XCTAssertNil(all.week[0].lunch)
        XCTAssertEqual(profile(ScheduleEdit.remove(all.week[0], from: all)).week, [])
    }

    func testRuleErrors() {
        let p = rules([]).space.profile
        fails("Отметьте хотя бы один день") { try ScheduleEdit.save(WeekRule(days: [], from: "10:00", to: "11:00"), in: p) }
        fails("Конец должен быть позже начала") { try ScheduleEdit.save(WeekRule(days: [1], from: "11:00", to: "11:00"), in: p) }
        fails("Перерыв должен быть внутри 10:00–15:00") {
            try ScheduleEdit.save(WeekRule(days: [1], from: "10:00", to: "15:00", lunch: TimeSpan(from: "14:00", to: "15:00")), in: p)
        }
    }

    func testDayHoursOffAndReset() throws {
        let r = applying(try ScheduleEdit.setHours(day(14), 720, 900, rules([])), to: [])
        XCTAssertEqual(r.workDay(day(14)), .init(start: 720, end: 900, busy: []), "обед шаблона к своим часам не относится")
        let d = r.space.days[0]
        let row = h.row(d.id, "day", d.data)
        XCTAssertEqual(try ScheduleEdit.setHours(day(14), 600, 1200, r), [.delete(id: d.id)], "часы как в шаблоне: исключения нет")
        XCTAssertEqual(ScheduleEdit.resetDay(day(14), r), [.delete(id: d.id)])
        let off = applying(ScheduleEdit.dayOff(day(14), r), to: [row])
        XCTAssertNil(off.workDay(day(14)))
        XCTAssertEqual(off.space.days.count, 1)
        XCTAssertEqual(ScheduleEdit.resetDay(day(15), r), [])
    }

    func testBusyTimeSurvivesReset() throws {
        let r = applying(try ScheduleEdit.addBusy(day(14), 600, 660, rules([])), to: [])
        let d = r.space.days[0]
        XCTAssertNotNil(d.busy[0].raw["id"]?.string, "по id занятое время удаляет веб-версия")
        XCTAssertFalse(d.isException)
        XCTAssertEqual(r.freeStarts(on: day(14)).first, 660)
        XCTAssertEqual(ScheduleEdit.resetDay(day(14), r).count, 1)
        XCTAssertEqual(ScheduleEdit.removeBusy(d.busy[0], on: day(14), r), [.delete(id: d.id)])
        fails("Конец должен быть позже начала") { try ScheduleEdit.addBusy(self.day(14), 600, 600, r) }
    }

    func testPeriodsGroupEditAndRemove() throws {
        let c = try ScheduleEdit.savePeriod(day(28), "2027-01-03", hours: nil, rules([]))
        XCTAssertEqual(c.count, 7)
        let rows = c.compactMap { c -> Row? in if case .put(let id, let k, let d) = c { return Row(id: id, kind: k, data: d) } else { return nil } }
        let r = rules(rows)
        XCTAssertEqual(r.periods().map(\.title), ["28 декабря – 3 января"])
        XCTAssertEqual(r.periods()[0].value, "выходной")
        let shorter = applying(try ScheduleEdit.savePeriod(day(29), day(30), hours: TimeSpan(from: "12:00", to: "15:00"), replacing: r.periods()[0], r), to: rows)
        XCTAssertEqual(shorter.periods().map(\.id), [day(29)])
        XCTAssertEqual(shorter.periods()[0].to, day(30))
        XCTAssertEqual(shorter.periods()[0].value, "12:00–15:00")
        XCTAssertEqual(applying(ScheduleEdit.removePeriod(r.periods()[0], r), to: rows).space.days, [])
    }

    func testPeriodErrors() {
        let r = rules([])
        fails("Эта дата уже прошла") { try ScheduleEdit.savePeriod(self.day(10), self.day(12), hours: nil, r) }
        fails("«По» не может быть раньше «С»") { try ScheduleEdit.savePeriod(self.day(14), self.day(12), hours: nil, r) }
        fails("Период не длиннее 3 месяцев") { try ScheduleEdit.savePeriod(self.day(14), "2027-03-16", hours: nil, r) }
        XCTAssertEqual(try ScheduleEdit.savePeriod(day(14), "2027-03-15", hours: nil, r).count, 92)
    }
}
