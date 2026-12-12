import XCTest
import CoreGraphics
@testable import Core

/// Стоимость, пакеты сессий, страница коуча и фото профиля (пакет iOS-6).
final class ProfileTests: XCTestCase {
    private func row(_ prof: JSONValue) -> Row {
        Row(id: "profile", kind: "profile", data: ["coachName": "Мария", "settings": ["duration": 60, "x": 1], "prof": prof], updated_at: nil)
    }
    private func prof(_ p: CoachProfile) -> JSONValue? { p.data["prof"] }

    func testTariffsKeepUnknownFieldsAndOrder() {
        let old: JSONValue = ["prices": [
            ["id": "a", "n": 5, "dur": 60, "price": 20000, "name": "", "note": "x"],
            ["id": "broken", "price": 0],
            ["id": "b", "n": 1, "dur": 90, "price": 6000, "name": "Длинная"],
        ], "new": "поле"]
        var p = CoachProfile(row: row(old))
        XCTAssertEqual(p.tariffs.map(\.id), ["b", "a"], "сначала разовые")
        XCTAssertEqual(prof(p), old, "без правок ничего не меняется")

        p.tariffs[1].price = 22000
        p.tariffs.removeAll { $0.id == "b" }
        p.tariffs.append(Tariff(id: "c", count: 1, duration: 45, price: 4000))
        let list = prof(p)?["prices"]?.array ?? []
        XCTAssertEqual(list.map { $0["id"]?.string }, ["a", "broken", "c"])
        XCTAssertEqual(list[0]["note"], "x")
        XCTAssertEqual(list[0]["price"], 22000)
        XCTAssertEqual(list[2], ["id": "c", "n": 1, "dur": 45, "price": 4000, "name": ""])
        XCTAssertEqual(prof(p)?["new"], "поле")
    }

    func testPageWritesOnlyChangedTexts() {
        var p = CoachProfile(row: row(["about": "Обо мне", "price": "5000 за час"]))
        p.rules = "За сутки"
        p.contact = "@maria"
        XCTAssertEqual(prof(p), ["about": "Обо мне", "price": "5000 за час", "rules": "За сутки", "contact": "@maria"])
        p.about = ""
        XCTAssertEqual(prof(p)?["about"], "")
    }

    func testTariffTitles() {
        XCTAssertEqual(Tariff(count: 5, duration: 60, price: 20000).title, "Пакет из 5 сессий")
        XCTAssertEqual(Tariff(count: 1, duration: 60, price: 5000).title, "Одна сессия")
        XCTAssertTrue(Tariff(count: 5, duration: 60, price: 20000).subtitle.hasSuffix("\(Fmt.rub(4000)) за сессию"))
    }

    func testPackageAddPayDelete() throws {
        let now = Date(timeIntervalSince1970: 1_790_000_000)
        let c = Client(row: Row(id: "c1", kind: "client", data: ["name": "Анна", "ava": "data:image/png;base64,AA", "pkgs": [["id": "old", "n": 3, "at": "2026-01-01", "z": 1]]], updated_at: nil))
        func pkgs(_ change: Change) -> [JSONValue] {
            guard case .put(_, _, let data) = change else { return [] }
            XCTAssertEqual(data["ava"], "data:image/png;base64,AA")
            return data["pkgs"]?.array ?? []
        }
        let k = SessionPackage(id: "pk-1", count: 5, duration: 60, price: 20000, start: "2026-12-01", paid: false, now: now)
        let added = pkgs(Action.add(k, to: c))
        XCTAssertEqual(added.count, 2)
        XCTAssertEqual(added[0]["z"], 1)
        XCTAssertEqual(added[1]["n"], 5)
        XCTAssertEqual(added[1]["dur"], 60)
        XCTAssertEqual(added[1]["paid"], false)
        XCTAssertEqual(added[1]["paidAt"], .null)
        let again = try XCTUnwrap(SessionPackage(json: added[1]))
        XCTAssertEqual([again.count, Int(again.price)], [5, 20000])
        XCTAssertEqual(again.start, "2026-12-01")

        var with = c
        with.packages.append(k)
        let paid = pkgs(Action.markPaid(k, of: with, now: now))[1]
        XCTAssertEqual(paid["paid"], true)
        XCTAssertNotNil(paid["paidAt"]?.string)
        XCTAssertEqual(pkgs(Action.delete(k, of: with)).count, 1)
    }

    func testContactLinksAndZones() {
        XCTAssertEqual(Fmt.contactURL("@maria_coach")?.absoluteString, "https://t.me/maria_coach")
        XCTAssertEqual(Fmt.contactURL("+7 (900) 123-45-67")?.absoluteString, "tel:+79001234567")
        XCTAssertEqual(Fmt.contactURL("https://example.com")?.absoluteString, "https://example.com")
        XCTAssertNil(Fmt.contactURL("звоните вечером"))
        XCTAssertNil(Fmt.contactURL("12345"))
        XCTAssertEqual(Fmt.zoneChoices("Asia/Tbilisi", local: "Europe/Moscow").last, "Asia/Tbilisi")
        XCTAssertEqual(Fmt.zoneChoices("", local: "Europe/Moscow").count, 12)
    }

    func testAvatarIsSmallSquare() throws {
        let c = CGContext(data: nil, width: 900, height: 600, bitsPerComponent: 8, bytesPerRow: 0, space: CGColorSpaceCreateDeviceRGB(),
                          bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue)!
        // Шум сжимается хуже всего.
        for x in stride(from: 0, to: 900, by: 4) { for y in stride(from: 0, to: 600, by: 4) {
            c.setFillColor(red: .random(in: 0...1), green: .random(in: 0...1), blue: .random(in: 0...1), alpha: 1)
            c.fill(CGRect(x: x, y: y, width: 4, height: 4))
        } }
        let url = try XCTUnwrap(PhotoData.avatar(try XCTUnwrap(c.makeImage()), zoom: 1.5, dx: 0.1))
        let image = try XCTUnwrap(PhotoData.image(url))
        XCTAssertEqual([image.width, image.height], [176, 176])
        XCTAssertLessThan(url.count, 19_000)
    }
}
