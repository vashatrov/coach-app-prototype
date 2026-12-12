import SwiftUI
import Core
import DesignSystem
import SharedViews
import NotesFeature

/// «Коуч»: страница коуча, пакет и оплата, свои сессии.
struct CoachPageView: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    let onProfile: () -> Void
    @State private var sheet: ClientSheet?

    var body: some View {
        Screen {
            ScreenHeader("Коуч") { ProfileButton(action: onProfile) }
            VStack(spacing: 10) {
                PersonAvatar(cabinet.coachName, photo: cabinet.snapshot.profile.photo, size: 84)
                Text(cabinet.coachName.isEmpty ? "Ваш коуч" : cabinet.coachName).font(.cardTitle)
            }
            .padding(.vertical, 4)

            if let me = cabinet.me {
                forCoach(me)
                sessions(me)
            }

            CoachInfo()
        }
        .hiddenNavigationBar()
        .clientSheet($sheet)
    }

    /// Анкета и отзыв: то, что клиент пишет коучу.
    @ViewBuilder private func forCoach(_ me: Client) -> some View {
        let intake = cabinet.snapshot.intake(of: me.id), review = cabinet.snapshot.review(of: me.id)
        let hasIntake = !cabinet.snapshot.profile.questions.isEmpty, hasReview = review != nil || me.reviewRequestedAt != nil
        if hasIntake || hasReview {
            Card(padding: 14) {
                VStack(spacing: 0) {
                    if hasIntake {
                        NavigationLink(value: NoteRoute.intake) {
                            ValueRow("Анкета знакомства", value: intake?.sent == true ? "Отправлена" : "Не заполнена", showsChevron: true)
                        }
                    }
                    if hasIntake && hasReview { RowDivider() }
                    if hasReview {
                        NavigationLink(value: NoteRoute.review(stars: 0)) {
                            ValueRow("Отзыв о коуче", value: review?.stars.map { "\($0) ★" } ?? "Коуч просит", showsChevron: true)
                        }
                    }
                }
                .buttonStyle(.plain)
            }
        }
    }

    @ViewBuilder private func sessions(_ me: Client) -> some View {
        let rules = cabinet.rules
        let use = rules.packageUse(of: me), unpaid = rules.unpaid(me)
        if !use.active.isEmpty || !unpaid.isEmpty {
            SectionHeader("Пакет и оплата")
            if !use.active.isEmpty { RowsCard(use.active) { PackageRow($0, left: use.left($0)) } }
            if !unpaid.isEmpty {
                Card {
                    VStack(alignment: .leading, spacing: 6) {
                        Tag("Не оплачено", color: p.warning)
                        Text("\(unpaid.count) \(Fmt.plural(unpaid.count, "сессия", "сессии", "сессий")): "
                             + unpaid.map { Fmt.shortDay($0.date) }.joined(separator: ", "))
                    }
                }
            }
        }

        let ahead = cabinet.snapshot.sessions(of: me.id).filter {
            $0.date > cabinet.now && $0.status != .cancelled && $0.declinedBy != "client" && !cabinet.hidden.contains($0.id)
        }
        let past = rules.past(of: me.id)
        SectionHeader("Мои сессии")
        if ahead.isEmpty {
            Card { Text("Будущих записей нет").foregroundStyle(p.secondary) }
        } else {
            RowsCard(ahead) { s in
                NavigationLink(value: ClientRoute.session(s.id)) {
                    ValueRow(Fmt.session(s, now: cabinet.now), subtitle: s.place + " · " + s.clientStatus, showsChevron: true)
                }
                .buttonStyle(.plain)
                .swipeActions(rules.canChange(s) ? [SwipeAction("Изменить", icon: "calendar") { sheet = .change(s.id, declining: false) }]
                              : s.status == .declined ? [SwipeAction("Убрать", icon: "xmark") { cabinet.hide(s.id) }] : [])
            }
        }
        if !past.isEmpty {
            Card(padding: 14) {
                NavigationLink(value: ClientRoute.pastSessions) { ValueRow("Прошедшие", value: "\(past.count)", showsChevron: true) }
                    .buttonStyle(.plain)
            }
        }
    }
}

struct PastSessionsView: View {
    @Environment(Cabinet.self) private var cabinet
    var body: some View {
        Screen {
            if let me = cabinet.me {
                RowsCard(Array(cabinet.rules.past(of: me.id).reversed())) { s in
                    NavigationLink(value: ClientRoute.session(s.id)) {
                        ValueRow(Fmt.dated(s), subtitle: Fmt.duration(s.duration) + " · " + s.place.lowercased(), showsChevron: true)
                    }
                    .buttonStyle(.plain)
                }
                .padding(.top, 8)
            }
        }
        .navigationTitle("Прошедшие сессии")
        .inlineNavigationTitle()
    }
}
