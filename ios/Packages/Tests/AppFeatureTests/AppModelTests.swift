import XCTest
import Core
import Backend
@testable import AppFeature

/// Запись с экрана: видно сразу, при ошибке сервера всё возвращается.
@MainActor
final class AppModelTests: XCTestCase {
    private var defaults: UserDefaults!
    private let suite = "coachapp.tests"
    private let account = Account(role: .coach, code: "ktest", name: "Коуч")

    override func setUp() async throws {
        defaults = UserDefaults(suiteName: suite)
        defaults.removePersistentDomain(forName: suite)
        defaults.set(try JSONEncoder().encode([account]), forKey: AppModel.accountsKey)
        defaults.set(account.id, forKey: AppModel.currentKey)
        StubServer.reset()
    }

    override func tearDown() async throws {
        defaults.removePersistentDomain(forName: suite)
        SnapshotCache.remove(account)
    }

    private func model() async -> (AppModel, Cabinet) {
        let config = URLSessionConfiguration.ephemeral
        config.protocolClasses = [StubServer.self]
        let m = AppModel(api: API(session: URLSession(configuration: config)), defaults: defaults)
        await m.refresh()
        return (m, m.cabinet!)
    }

    private func wait(_ what: String, until done: () -> Bool) async {
        for _ in 0..<200 where !done() { try? await Task.sleep(for: .milliseconds(10)) }
        XCTAssertTrue(done(), what)
    }

    func testChangeIsVisibleAtOnceAndReachesServer() async {
        let (m, c) = await model()
        let client = c.snapshot.clients[0]
        c.perform(Action.setFrequency(client, 14), notice: "Готово")
        XCTAssertEqual(c.snapshot.clients[0].every, 14, "до ответа сервера")
        await wait("дошло до сервера") { StubServer.puts == 1 && StubServer.loads == 2 }
        await wait("экран с данными сервера") { c.snapshot.clients[0].every == 14 }
        XCTAssertEqual(c.notice?.isError, false)
        withExtendedLifetime(m) {}
    }

    func testFailedWriteRollsBack() async {
        let (m, c) = await model()
        StubServer.failsWrites = true
        c.perform(Action.setFrequency(c.snapshot.clients[0], 14), notice: "Готово")
        XCTAssertEqual(c.snapshot.clients[0].every, 14)
        await wait("сообщение об ошибке") { c.notice?.isError == true }
        XCTAssertEqual(c.snapshot.clients[0].every, 7, "вернулось как было")
        withExtendedLifetime(m) {}
    }

    func testFeedAndHiddenSurviveRestartAndGoAwayOnSignOut() async {
        let (m, c) = await model()
        c.hide("подсказка")
        let again = AppModel(defaults: defaults)
        XCTAssertEqual(again.cabinet?.hidden, ["подсказка"])
        m.signOut(account)
        XCTAssertNil(m.cabinet)
        XCTAssertEqual(LocalStore(defaults: defaults).hidden(account), [])
    }
}

/// Сервер понарошку: один клиент, запоминает частоту встреч.
private final class StubServer: URLProtocol, @unchecked Sendable {
    nonisolated(unsafe) static var failsWrites = false
    nonisolated(unsafe) static var puts = 0
    nonisolated(unsafe) static var loads = 0
    nonisolated(unsafe) static var client = ""

    static func reset() {
        failsWrites = false
        puts = 0
        loads = 0
        client = #"{"name":"Анна","every":7}"#
    }

    override class func canInit(with request: URLRequest) -> Bool { true }
    override class func canonicalRequest(for request: URLRequest) -> URLRequest { request }
    override func stopLoading() {}

    override func startLoading() {
        var status = 200, body = "null"
        switch request.url!.lastPathComponent {
        case "ca_get":
            Self.loads += 1
            body = #"[{"id":"c1","kind":"client","data":\#(Self.client),"updated_at":null}]"#
        case "ca_links_list": body = "[]"
        case "ca_put" where Self.failsWrites:
            status = 500
            body = #"{"message":"нет"}"#
        case "ca_put":
            Self.puts += 1
            Self.client = #"{"name":"Анна","every":14}"#
        default: break
        }
        client?.urlProtocol(self, didReceive: HTTPURLResponse(url: request.url!, statusCode: status, httpVersion: nil, headerFields: nil)!,
                            cacheStoragePolicy: .notAllowed)
        client?.urlProtocol(self, didLoad: Data(body.utf8))
        client?.urlProtocolDidFinishLoading(self)
    }
}
