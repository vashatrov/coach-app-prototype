import SwiftUI
import Core
import DesignSystem

extension View {
    /// Смахнуть будущую сессию в списке: перенести или отменить.
    func sessionSwipe(_ s: Session) -> some View { modifier(SessionSwipe(session: s)) }
}

private struct SessionSwipe: ViewModifier {
    @Environment(Cabinet.self) private var cabinet
    let session: Session
    @State private var timing = false
    @State private var cancelling = false

    private var actions: [SwipeAction] {
        guard session.isActive, session.date > cabinet.now else { return [] }
        let move = SwipeAction("Перенести", icon: "calendar") { timing = true }
        // Запрос клиента не отменяют, а отклоняют в «Нужно решить».
        if session.status == .pending && !session.waitsClient { return [move] }
        return [move, SwipeAction("Отменить", icon: "xmark.circle", destructive: true) { cancelling = true }]
    }

    func body(content: Content) -> some View {
        content
            .swipeActions(actions)
            .sheet(isPresented: $timing) { SessionTimeSheet(session: session, fixing: false) }
            .confirmationDialog("Отменить сессию?", isPresented: $cancelling, titleVisibility: .visible) {
                Button("Отменить сессию", role: .destructive) { cabinet.perform(Action.cancelByCoach(session), notice: "Сессия отменена") }
                Button("Не отменять", role: .cancel) {}
            } message: {
                Text("\(cabinet.snapshot.client(session.clientId)?.name ?? "Клиент"), \(Fmt.dated(session)). Клиент увидит, что вы не сможете в это время, и выберет другое.")
            }
    }
}
