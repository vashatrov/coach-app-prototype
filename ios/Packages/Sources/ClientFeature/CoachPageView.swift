import SwiftUI
import Core
import DesignSystem
import SharedViews

/// «Коуч»: страница коуча, пакет и оплата, свои сессии.
struct CoachPageView: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    let onProfile: () -> Void

    var body: some View {
        let profile = cabinet.snapshot.profile
        Screen {
            ScreenHeader("Коуч") { ProfileButton(initials: Fmt.initials(cabinet.myName), action: onProfile) }
            VStack(spacing: 10) {
                AvatarView(initials: Fmt.initials(cabinet.coachName), size: 84)
                Text(cabinet.coachName.isEmpty ? "Ваш коуч" : cabinet.coachName).font(.cardTitle)
            }
            .padding(.vertical, 4)

            if let me = cabinet.me { sessions(me) }

            if !profile.about.isEmpty { TextSection("О себе", profile.about) }
            if !profile.approach.isEmpty { TextSection("Специализация и подход", profile.approach) }

            SectionHeader("Формат работы")
            RowsCard(format(profile)) { ValueRow($0.id, value: $0.value) }
            if !profile.tariffs.isEmpty {
                SectionHeader("Стоимость")
                TariffsCard(profile.tariffs)
            }
            if !profile.rules.isEmpty { TextSection("Правила переноса и отмены", profile.rules) }
        }
        .hiddenNavigationBar()
    }

    private struct Line: Identifiable {
        let id: String
        let value: String
    }

    private func format(_ c: CoachProfile) -> [Line] {
        [Line(id: "Длительность сессии", value: Fmt.duration(c.duration)),
         Line(id: "Формат", value: c.format),
         Line(id: "Стоимость", value: c.tariffs.isEmpty ? c.priceText : ""),
         Line(id: "Связь", value: c.contact),
         Line(id: "Часовой пояс", value: Fmt.zone(c.timeZone, now: cabinet.now))].filter { !$0.value.isEmpty }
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
            RowsCard(ahead) { s in ValueRow(Fmt.session(s, now: cabinet.now), subtitle: s.place + " · " + status(s)) }
        }
        if !past.isEmpty {
            Card(padding: 14) {
                NavigationLink { PastSessionsView() } label: { ValueRow("Прошедшие", value: "\(past.count)", showsChevron: true) }
                    .buttonStyle(.plain)
            }
        }
    }

    private func status(_ s: Session) -> String {
        switch s.status {
        case .pending: return s.waitsClient ? "коуч предлагает это время" : "ждёт подтверждения коуча"
        case .declined: return "коуч не смог в это время"
        case .cancelled: return "отменена"
        case .confirmed: return s.createdBy == .coach ? "коуч записал вас" : "подтверждена"
        }
    }
}

private struct PastSessionsView: View {
    @Environment(Cabinet.self) private var cabinet
    var body: some View {
        Screen {
            if let me = cabinet.me {
                RowsCard(Array(cabinet.rules.past(of: me.id).reversed())) { s in
                    ValueRow(Fmt.dated(s), subtitle: Fmt.duration(s.duration) + " · " + s.place.lowercased())
                }
                .padding(.top, 8)
            }
        }
        .navigationTitle("Прошедшие сессии")
        .inlineNavigationTitle()
    }
}
