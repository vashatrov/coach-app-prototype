import SwiftUI
import Core

/// Экраны заметок, дневника, отзывов и анкеты.
public enum NoteRoute: Hashable {
    case note(String)
    case newNote(clientId: String?)
    case diary(clientId: String)
    case day(clientId: String, String)
    /// Отзыв клиента: у клиента свой, с оценкой, которую он уже нажал на главной.
    case review(stars: Int)
    case clientReview(String)
    case reviews
    case intake
}

/// Экраны вкладок коуча и клиента, куда ведут заметки и отзывы.
public enum PlaceRoute: Hashable {
    case session(String)
    case client(String)
    case about(String)
}

public extension View {
    func noteDestinations<Place: View>(@ViewBuilder place: @escaping (PlaceRoute) -> Place) -> some View {
        navigationDestination(for: PlaceRoute.self, destination: place)
            .navigationDestination(for: NoteRoute.self) { route in
                switch route {
                case .note(let id): NoteScreen(id: id)
                case .newNote(let client): NoteScreen(clientId: client)
                case .diary(let id): ClientDiaryScreen(clientId: id)
                case .day(let id, let day): DiaryDayScreen(clientId: id, day: day)
                case .review(let stars): ReviewScreen(stars: stars)
                case .clientReview(let id): ClientReviewScreen(clientId: id)
                case .reviews: ReviewsScreen()
                case .intake: IntakeScreen()
                }
            }
    }
}
