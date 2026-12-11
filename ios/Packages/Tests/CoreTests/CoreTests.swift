import XCTest
@testable import Core

final class CoreTests: XCTestCase {
    let sample = """
    [
      {"id":"profile","kind":"profile","data":{"coachName":"Вова","settings":{"duration":60}},"updated_at":"2026-12-10T10:00:00+00:00"},
      {"id":"c1","kind":"client","data":{"name":"Мария Ким","archived":null,"every":7},"updated_at":null},
      {"id":"c2","kind":"client","data":{"name":"Анна Тестова","archived":"2026-12-01T10:00:00.000Z"},"updated_at":null},
      {"id":"c3","kind":"client","data":{"name":""},"updated_at":null},
      {"id":"s1","kind":"session","data":{"cid":"c1","date":"2030-01-02T07:00:00.000Z","dur":90,"status":"pending","wait":"coach","fmt":"offline"},"updated_at":null},
      {"id":"s2","kind":"session","data":{"cid":"c1","date":"2030-01-01T07:00:00.000Z","status":"confirmed"},"updated_at":null},
      {"id":"s3","kind":"session","data":{"cid":"c2","date":"2020-01-01T07:00:00.000Z","status":"confirmed"},"updated_at":null},
      {"id":"s4","kind":"session","data":{"cid":"gone","date":"2030-01-01T07:00:00.000Z"},"updated_at":null},
      {"id":"t1","kind":"task","data":{"cid":"c1","title":"X","steps":[{"t":"a","done":true}]},"updated_at":null}
    ]
    """

    func rows() throws -> [Row] {
        try JSONDecoder().decode([Row].self, from: Data(sample.utf8))
    }

    func testDecodeRows() throws {
        let r = try rows()
        XCTAssertEqual(r.count, 9)
        XCTAssertEqual(r[0]["coachName"].string, "Вова")
        XCTAssertEqual(r[0]["settings"]["duration"]?.int, 60)
        XCTAssertTrue(r[1]["archived"].isNull)
    }

    func testSnapshotCoach() throws {
        let s = SpaceSnapshot.from(rows: try rows(), role: .coach, clientId: nil)
        XCTAssertEqual(s.coachName, "Вова")
        XCTAssertEqual(s.clients.map(\.name), ["Анна Тестова", "Без имени", "Мария Ким"])
        XCTAssertEqual(s.activeClients.count, 2)
        XCTAssertEqual(s.archivedClients.map(\.id), ["c2"])
        XCTAssertEqual(s.sessions.map(\.id), ["s3", "s2", "s1"], "сессии неизвестных клиентов отброшены, сортировка по дате")
        let now = DateParse.parse("2026-12-11T00:00:00Z")!
        XCTAssertEqual(s.upcoming(after: now).map(\.id), ["s2", "s1"])
        XCTAssertEqual(s.requests(waitingFor: .coach, after: now).map(\.id), ["s1"])
        let s1 = s.sessions.first { $0.id == "s1" }!
        XCTAssertEqual(s1.duration, 90)
        XCTAssertFalse(s1.online)
    }

    func testSnapshotClientKeepsOnlyOwn() throws {
        let s = SpaceSnapshot.from(rows: try rows(), role: .client, clientId: "c1")
        XCTAssertEqual(s.clients.map(\.id), ["c1"])
        XCTAssertEqual(Set(s.sessions.map(\.id)), ["s1", "s2"])
    }

    func testCodes() {
        let k = Codes.newCoachCode()
        XCTAssertEqual(k.count, 33)
        XCTAssertEqual(Codes.extract(k, role: .coach), k)
        XCTAssertNil(Codes.extract(k, role: .client))
        let c = "c0123456789abcdef0123456789abcdef"
        XCTAssertEqual(Codes.extract("https://shatrovphoto.ru/coach-app-demo#join=\(c)", role: .client), c)
        XCTAssertEqual(Codes.extract("  \(c.uppercased())\n", role: .client), c)
        XCTAssertEqual(Codes.extract("https://x.ru/#coach=\(k)&x=1", role: .coach), k)
        XCTAssertNil(Codes.extract("hello", role: .coach))
        XCTAssertNil(Codes.extract("kzzzzzzzzzzzzzzzzzzzz", role: .coach))
    }

    func testDateParse() {
        XCTAssertNotNil(DateParse.parse("2026-12-12T07:00:00.000Z"))
        XCTAssertNotNil(DateParse.parse("2026-12-12T07:00:00Z"))
        XCTAssertNotNil(DateParse.parse("2026-12-12T10:00"))
        XCTAssertNil(DateParse.parse(""))
        let d = DateParse.parse("2026-12-12T07:00:00.000Z")!
        XCTAssertEqual(DateParse.string(d), "2026-12-12T07:00:00.000Z")
    }

    func testNewCabinetProfileRoundTrip() throws {
        let p = NewCabinet.profile(coachName: "Вова", weekId: "w1")
        let data = try JSONEncoder().encode(p)
        let back = try JSONDecoder().decode(JSONValue.self, from: data)
        XCTAssertEqual(back["coachName"]?.string, "Вова")
        XCTAssertEqual(back["settings"]?["week"]?.array?.first?["days"]?.array?.count, 5)
        XCTAssertEqual(back["intake"]?["questions"]?.array?.count, 4)
        XCTAssertTrue(String(decoding: data, as: UTF8.self).contains("\"duration\":60"), "целые числа уходят без .0")
    }

    func testInitials() {
        XCTAssertEqual(Fmt.initials("Мария Ким"), "МК")
        XCTAssertEqual(Fmt.initials("Анна"), "А")
        XCTAssertEqual(Fmt.initials(""), "?")
    }

    func testPlural() {
        let f = { (n: Int) in Fmt.plural(n, "клиент", "клиента", "клиентов") }
        XCTAssertEqual([1, 2, 5, 11, 12, 21, 22, 25, 111, 104].map(f),
                       ["клиент", "клиента", "клиентов", "клиентов", "клиентов", "клиент", "клиента", "клиентов", "клиентов", "клиента"])
    }

    func testChannels() {
        let a = Account(role: .coach, code: "kabc", name: "Вова")
        XCTAssertEqual(a.channels(links: ["c1": "cB", "c2": "cA"]), ["ca:kabc", "ca:cA", "ca:cB"])
    }
}
