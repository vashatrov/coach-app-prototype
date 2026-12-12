import SwiftUI
import Core
import DesignSystem
import SharedViews
import TasksFeature
import NotesFeature

/// «Главная» клиента: следующая встреча, «Нужно от вас», три задания, настроение.
struct ClientHomeView: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    let onProfile: () -> Void
    let onTasks: () -> Void
    @State private var sheet: ClientSheet?

    var body: some View {
        let name = cabinet.me?.firstName ?? cabinet.account.name.split(separator: " ").first.map(String.init) ?? ""
        Screen {
            ScreenHeader("Здравствуйте, \(name)", subtitle: Fmt.longDay(Date())) {
                ProfileButton(action: onProfile)
            }
            if let me = cabinet.me { content(me) } else if case .failed = cabinet.sync {
                Card { EmptyState(icon: "link", title: "Данных нет", text: "Если приглашение не действует, попросите у коуча новую ссылку и добавьте вход в профиле") }
            }
        }
        .keepsTicked()
        .hiddenNavigationBar()
        .clientSheet($sheet)
    }

    @ViewBuilder private func content(_ me: Client) -> some View {
        let rules = cabinet.rules
        let next = rules.clientNext(me)
        if let next { nextCard(next, rules) }
        Button(next == nil ? "Записаться на сессию" : "Записаться ещё") { sheet = .book(nil) }
            .buttonStyle(.primary)

        let actions = rules.clientActions(me)
        if !actions.isEmpty {
            SectionHeader("Нужно от вас")
            ForEach(actions) { ClientActionCard(action: $0, sheet: $sheet) }
        }

        let open = Array(rules.openTasks(of: me.id).prefix(3))
        SectionHeader("Задания") { Button("Все", action: onTasks) }
        if open.isEmpty {
            Card { Text("Открытых заданий нет").foregroundStyle(p.secondary) }
        } else {
            RowsCard(open, inset: 36) { TaskRow($0) }
        }

        SectionHeader("Как вы сегодня?")
        let today = rules.diary(of: me.id).first { $0.day == rules.today }
        Card(padding: 14) {
            VStack(spacing: 6) {
                MoodPicker(day: rules.today)
                RowDivider()
                DiaryTodayLink(clientId: me.id, day: rules.today,
                               title: today?.text.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty == false ? "Дописать запись" : "Записать мысли")
            }
        }
    }

    private func nextCard(_ s: Session, _ rules: Rules) -> some View {
        Card(padding: 18) {
            VStack(alignment: .leading, spacing: 10) {
                NavigationLink(value: ClientRoute.session(s.id)) {
                    HStack {
                        VStack(alignment: .leading, spacing: 10) {
                            HStack(spacing: 8) {
                                Text("Следующая сессия").font(.subheadline).foregroundStyle(p.secondary)
                                NewTag(id: s.id)
                            }
                            Text(Fmt.session(s, now: cabinet.now)).font(.cardTitle)
                            Text(s.place + (cabinet.coachName.isEmpty ? "" : " · \(cabinet.coachName)")).font(.subheadline).foregroundStyle(p.secondary)
                            PreparationLine(session: s)
                        }
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .multilineTextAlignment(.leading)
                        Image(systemName: "chevron.right").font(.footnote.weight(.semibold)).foregroundStyle(p.tertiary)
                    }
                    .contentShape(Rectangle())
                }
                .buttonStyle(.plain)
                if rules.needsVisit(s) {
                    VisitButtons(session: s, sheet: $sheet)
                } else if s.visit != nil {
                    Label("Вы подтвердили, что придёте", systemImage: "checkmark").font(.subheadline).foregroundStyle(p.success)
                } else if s.status == .pending {
                    Tag("ждёт подтверждения коуча", color: p.warning)
                }
            }
        }
    }
}

struct PreparationLine: View {
    @Environment(\.palette) private var p
    let session: Session
    var body: some View {
        if !session.preparation.isEmpty {
            (Text("Подготовить: ").fontWeight(.semibold).foregroundColor(p.coach) + Text(session.preparation))
                .font(.subheadline)
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(10)
                .background(p.coach.opacity(0.13), in: RoundedRectangle(cornerRadius: 12, style: .continuous))
        }
    }
}

struct VisitButtons: View {
    @Environment(Cabinet.self) private var cabinet
    let session: Session
    @Binding var sheet: ClientSheet?
    var body: some View {
        HStack(spacing: 8) {
            Button("Не приду") { sheet = .change(session.id, declining: true) }.buttonStyle(.mini)
            Button("Приду") {
                cabinet.perform(Action.willCome(session), notice: "Коуч увидит, что вы придёте")
            }
            .buttonStyle(.miniPrimary)
        }
    }
}

/// Одна карточка из «Нужно от вас».
private struct ClientActionCard: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    let action: Rules.ClientAction
    @Binding var sheet: ClientSheet?

    var body: some View {
        Card {
            VStack(alignment: .leading, spacing: 10) {
                switch action {
                case .intake:
                    let n = cabinet.snapshot.profile.questions.count
                    title("Анкета знакомства", "\(n) \(Fmt.plural(n, "вопрос", "вопроса", "вопросов")) от коуча до первой встречи")
                    NavigationLink("Заполнить", value: NoteRoute.intake).buttonStyle(.miniPrimary)
                case .offer(let s): offer(s)
                case .visit(let s):
                    title(Fmt.session(s, now: cabinet.now), "Подтвердите, что придёте")
                    VisitButtons(session: s, sheet: $sheet)
                case .rebook(let r):
                    title("Запишитесь на следующую встречу",
                          (r.every.map { "Коуч предлагает встречаться \(Frequency.title($0).lowercased()). " } ?? "")
                          + (r.slot?.date().map { "Ближайшее подходящее время: \(Fmt.when($0, now: cabinet.now))." } ?? ""))
                    HStack(spacing: 8) {
                        Button("Не сейчас") { cabinet.hide(cabinet.rules.rebookKey(r.last)) }.buttonStyle(.mini)
                        Button("Выбрать время") { sheet = .book(r.slot) }.buttonStyle(.miniPrimary)
                    }
                case .review(let update):
                    ReviewAsk(isUpdate: update)
                }
            }
        }
    }

    private func offer(_ s: Session) -> some View {
        Group {
            title("Коуч предлагает время", "\(Fmt.session(s, now: cabinet.now)) · \(s.place.lowercased())")
            PreparationLine(session: s)
            OfferButtons(session: s, sheet: $sheet)
        }
    }

    private func title(_ t: String, _ sub: String) -> some View {
        VStack(alignment: .leading, spacing: 3) {
            Text(t).fontWeight(.semibold)
            if !sub.isEmpty { Text(sub).font(.subheadline).foregroundStyle(p.secondary).fixedSize(horizontal: false, vertical: true) }
        }
    }
}
