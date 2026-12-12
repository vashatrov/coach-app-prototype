import SwiftUI
import Core
import DesignSystem

/// Одно решение коуча с кнопками: запрос, отмена, оплата, «Пора записать снова».
struct DecisionRow: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    let item: Rules.Decision
    let client: Client
    @State private var declining = false

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            switch item {
            case .request(let s): request(s)
            case .cancelled(let s):
                text("Отменил(а)", Fmt.session(s, now: cabinet.now))
                if s.late { note("Меньше чем за 24 ч", p.danger) }
                if !s.reason.isEmpty { note("Причина: «\(s.reason)»") }
            case .askPayment(let s):
                text("Оплатил(а)?", sessionWithPrice(s))
                buttons {
                    Button("Пока нет") { pay(s, .unpaid, "Сессия ждёт оплаты") }.buttonStyle(.mini)
                    Button("Оплачено") { pay(s, .paid, "Отмечено: оплачено") }.buttonStyle(.miniPrimary)
                }
            case .unpaid(let s):
                text("Ждёт оплаты", sessionWithPrice(s))
                buttons { Button("Оплачено") { pay(s, .paid, "Отмечено: оплачено") }.buttonStyle(.miniPrimary) }
            case .unpaidPackage(let k):
                text("Ждёт оплаты", k.title + (k.price > 0 ? ", \(Fmt.rub(k.price))" : ""))
                buttons {
                    Button("Оплачено") {
                        cabinet.perform(Action.markPaid(k, of: client), notice: "Пакет оплачен", undo: client.change)
                    }
                    .buttonStyle(.miniPrimary)
                }
            case .rebook(let r): rebook(r)
            }
        }
        .padding(.vertical, 12)
    }

    @ViewBuilder private func request(_ s: Session) -> some View {
        text(s.movedFrom == nil ? "Просит запись" : "Просит перенести",
             "\(Fmt.session(s, now: cabinet.now)), \(s.place.lowercased())")
        if let old = s.movedFrom {
            note("Было \(Fmt.when(old, now: cabinet.now).lowercased())" + (s.late ? ", меньше чем за 24 ч" : ""))
        }
        if !s.comment.isEmpty { note("«\(s.comment)»") }
        if !s.reason.isEmpty { note("Причина: «\(s.reason)»") }
        buttons {
            Button("Отклонить") { declining = true }.buttonStyle(.mini)
            Button("Подтвердить") { cabinet.perform(Action.confirm(s), notice: "Запись подтверждена") }.buttonStyle(.miniPrimary)
        }
        .confirmationDialog("Отклонить запись?", isPresented: $declining, titleVisibility: .visible) {
            Button("Отклонить", role: .destructive) { cabinet.perform(Action.decline(s), notice: "Запись отклонена") }
            Button("Не отклонять", role: .cancel) {}
        } message: {
            Text("\(client.name), \(Fmt.session(s, now: cabinet.now)). Клиент увидит, что время не подошло, и сможет выбрать другое.")
        }
    }

    @ViewBuilder private func rebook(_ r: Rules.Rebook) -> some View {
        text("Пора записать снова", r.asksFrequency ? "как часто встречаетесь?" : Frequency.title(r.every).lowercased())
        buttons {
            Button("Позже") { cabinet.hide(cabinet.rules.rebookKey(r.last)) }
                .buttonStyle(.mini)
                .frame(maxWidth: r.slot == nil ? nil : 88)
            if let slot = r.slot {
                Button("Предложить \(slot.date().map(Fmt.shortDay) ?? ""), \(slot.time)") { propose(slot) }
                    .buttonStyle(.miniPrimary)
            } else {
                ForEach([7, 14, 28], id: \.self) { days in
                    Button(Frequency.short(days)) {
                        cabinet.perform(Action.setFrequency(client, days), notice: "Частота: \(Frequency.title(days).lowercased())")
                    }
                    .buttonStyle(.mini)
                }
            }
        }
    }

    private func propose(_ slot: Rules.Slot) {
        cabinet.now = Date()
        guard let change = Action.propose(slot, to: client, rules: cabinet.rules) else {
            cabinet.notice = Notice("Это время уже занято", isError: true)
            return
        }
        cabinet.perform(change, notice: "Предложение отправлено: \(slot.date().map { Fmt.when($0) } ?? "")")
    }

    private func pay(_ s: Session, _ payment: Payment, _ message: String) {
        cabinet.perform(Action.setPayment(s, payment), notice: message, undo: s.change)
    }

    private func sessionWithPrice(_ s: Session) -> String {
        let price = cabinet.rules.price(of: s)
        return Fmt.session(s, now: cabinet.now) + (price > 0 ? ", \(Fmt.rub(price))" : "")
    }

    private func text(_ title: String, _ rest: String) -> some View {
        (Text(title).fontWeight(.semibold) + Text(" · \(rest)")).font(.subheadline).fixedSize(horizontal: false, vertical: true)
    }
    private func note(_ s: String, _ color: Color? = nil) -> some View {
        Text(s).font(.subheadline).foregroundStyle(color ?? p.secondary).fixedSize(horizontal: false, vertical: true)
    }
    private func buttons<C: View>(@ViewBuilder _ content: () -> C) -> some View {
        HStack(spacing: 8) { content() }
    }
}
