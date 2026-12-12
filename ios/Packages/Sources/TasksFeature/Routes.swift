import SwiftUI
import Core

/// Экраны заданий и целей, общие для коуча и клиента.
public enum WorkRoute: Hashable {
    case task(String)
    case goal(String)
    case allTasks(clientId: String)
    case trash(clientId: String)
    case goalArchive(clientId: String)
}

public extension View {
    /// Подключить экраны заданий и целей к навигации вкладки.
    func workDestinations() -> some View {
        navigationDestination(for: WorkRoute.self) { route in
            switch route {
            case .task(let id): TaskScreen(taskId: id)
            case .goal(let id): GoalScreen(goalId: id)
            case .allTasks(let id): AllTasksScreen(clientId: id)
            case .trash(let id): TrashScreen(clientId: id)
            case .goalArchive(let id): GoalArchiveScreen(clientId: id)
            }
        }
    }

    /// Отмеченные задания остаются на месте, пока открыт этот экран.
    func keepsTicked() -> some View { modifier(KeepsTicked()) }
}

private struct KeepsTicked: ViewModifier {
    @Environment(Cabinet.self) private var cabinet
    func body(content: Content) -> some View { content.onAppear { cabinet.forgetKept() } }
}
