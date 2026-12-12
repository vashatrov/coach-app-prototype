import Foundation

/// Действия с экранов. Каждое возвращает, что записать на сервер, и ничего не делает само.
public enum Action {
    // MARK: коуч

    public static func confirm(_ s: Session) -> Change {
        var s = s
        s.status = .confirmed
        return s.change
    }

    public static func decline(_ s: Session) -> Change {
        var s = s
        s.status = .declined
        return s.change
    }

    public static func setPayment(_ s: Session, _ payment: Payment?, now: Date = Date()) -> Change {
        var s = s
        s.payment = payment
        s.paidAt = payment == nil ? nil : now
        return s.change
    }

    public static func markPaid(_ p: SessionPackage, of c: Client, _ paid: Bool = true, now: Date = Date()) -> Change {
        var c = c
        if let i = c.packages.firstIndex(where: { $0.id == p.id }) {
            c.packages[i].paid = paid
            c.packages[i].paidAt = paid ? now : nil
        }
        return c.change
    }

    public static func add(_ p: SessionPackage, to c: Client) -> Change {
        var c = c
        c.packages.append(p)
        return c.change
    }

    public static func delete(_ p: SessionPackage, of c: Client) -> Change {
        var c = c
        c.packages.removeAll { $0.id == p.id }
        return c.change
    }

    public static func setFrequency(_ c: Client, _ every: Int) -> Change {
        var c = c
        c.every = every
        return c.change
    }

    public static func setArchived(_ c: Client, _ archived: Bool, now: Date = Date()) -> Change {
        var c = c
        c.archivedAt = archived ? now : nil
        return c.change
    }

    /// Предложить клиенту время. nil, если его уже заняли.
    public static func propose(_ slot: Rules.Slot, to c: Client, rules: Rules, id: String = NewId.make()) -> Change? {
        guard rules.freeStarts(on: slot.key).contains(slot.minute), let date = slot.date(rules.calendar) else { return nil }
        return Session(id: id, clientId: c.id, date: date, duration: rules.space.profile.duration,
                       status: .pending, waitingFor: .client, createdBy: .coach).change
    }

    public static func saveAbout(_ text: String, of clientId: String, in space: SpaceSnapshot, now: Date = Date()) -> Change {
        var n = space.about(clientId) ?? .about(clientId: clientId)
        n.text = text
        n.at = now
        return n.change
    }

    // MARK: клиент

    public static func willCome(_ s: Session, now: Date = Date()) -> Change {
        var s = s
        s.visit = now
        return s.change
    }

    public static func accept(_ s: Session) -> Change { confirm(s) }

    public static func reject(_ s: Session) -> Change {
        var s = s
        s.status = .declined
        s.declinedBy = Role.client.rawValue
        return s.change
    }
}
