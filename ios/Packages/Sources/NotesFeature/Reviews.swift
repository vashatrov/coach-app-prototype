import SwiftUI
import Core
import DesignSystem
import SharedViews

/// Оценка звёздами, только посмотреть.
public struct Stars: View {
    @Environment(\.palette) private var p
    let count: Int
    let size: CGFloat
    public init(_ count: Int?, size: CGFloat = 15) {
        self.count = count ?? 0
        self.size = size
    }
    public var body: some View {
        HStack(spacing: size * 0.2) {
            ForEach(1...5, id: \.self) { i in
                Image(systemName: i <= count ? "star.fill" : "star").font(.system(size: size)).foregroundStyle(i <= count ? p.accent : p.tertiary)
            }
        }
        .accessibilityElement()
        .accessibilityLabel("\(count) из 5")
    }
}

/// «Коуч просит отзыв» на главной клиента: звезда сразу открывает отзыв с этой оценкой.
public struct ReviewAsk: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    let isUpdate: Bool
    public init(isUpdate: Bool) { self.isUpdate = isUpdate }

    public var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack(spacing: 6) {
                Text(isUpdate ? "Коуч просит обновить отзыв" : "Коуч просит отзыв").fontWeight(.semibold)
                NewTag(id: "rq-\(cabinet.me?.id ?? "")")
            }
            Text("Оцените работу с коучем и напишите пару слов. Отзыв увидит только коуч.")
                .font(.subheadline).foregroundStyle(p.secondary).fixedSize(horizontal: false, vertical: true)
            if !isUpdate {
                HStack(spacing: 0) {
                    ForEach(1...5, id: \.self) { i in
                        NavigationLink(value: NoteRoute.review(stars: i)) {
                            Image(systemName: "star").font(.system(size: 26, weight: .light)).foregroundStyle(p.accent)
                                .frame(maxWidth: .infinity, minHeight: 48).contentShape(Rectangle())
                        }
                        .buttonStyle(.plain)
                        .accessibilityLabel("\(i) из 5")
                    }
                }
            }
            HStack(spacing: 8) {
                Button("Не сейчас") { cabinet.postponeReview() }.buttonStyle(.mini)
                if isUpdate { NavigationLink("Открыть отзыв", value: NoteRoute.review(stars: 0)).buttonStyle(.miniPrimary) }
            }
        }
    }
}

/// Отзыв клиента о коуче: черновик до «Отправить», потом только просмотр.
struct ReviewScreen: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    @Environment(\.dismiss) private var dismiss
    let stars: Int
    @State private var ready = false
    @State private var deleting = false

    var body: some View {
        Screen {
            if let me = cabinet.me {
                let review = cabinet.snapshot.review(of: me.id)
                if let draft = cabinet.reviewDraft {
                    form(draft)
                } else if let review {
                    sent(review, me)
                } else if me.reviewRequestedAt == nil {
                    Card { EmptyState(icon: "star", title: "Пока не нужно", text: "Когда коуч попросит отзыв, вы увидите просьбу на главной") }
                }
            }
        }
        .scrollDismissesKeyboard(.interactively)
        .navigationTitle(cabinet.reviewDraft?.isEdit == true ? "Изменить отзыв" : "Отзыв о коуче")
        .inlineNavigationTitle()
        .onAppear {
            cabinet.markRead { $0.kind == .review }
            guard !ready else { return }
            ready = true
            guard let me = cabinet.me else { return }
            if cabinet.snapshot.review(of: me.id) != nil {
                // Правку прошлого отзыва начинают заново, кнопкой «Изменить».
                cabinet.reviewDraft = nil
            } else if me.reviewRequestedAt == nil {
                cabinet.reviewDraft = nil
            } else {
                if cabinet.reviewDraft == nil { cabinet.reviewDraft = ReviewDraft() }
                if stars > 0 { cabinet.reviewDraft?.stars = stars }
            }
        }
    }

    @ViewBuilder private func form(_ d: ReviewDraft) -> some View {
        SectionHeader("Ваша оценка коучу")
        Card(padding: 14) {
            HStack(spacing: 0) {
                ForEach(1...5, id: \.self) { i in
                    Button { cabinet.reviewDraft?.stars = i } label: {
                        Image(systemName: i <= d.stars ? "star.fill" : "star").font(.system(size: 30, weight: .light))
                            .foregroundStyle(p.accent).frame(maxWidth: .infinity, minHeight: 52).contentShape(Rectangle())
                    }
                    .buttonStyle(.plain)
                    .accessibilityLabel("\(i) из 5")
                    .accessibilityAddTraits(i == d.stars ? .isSelected : [])
                }
            }
            .sensoryFeedback(.selection, trigger: d.stars)
        }
        Hint("Оценка работы коуча в целом, а не отдельной сессии")
        SectionHeader("Отзыв")
        TextBox("Что изменилось за время работы, что ценно, что можно улучшить",
                Binding(get: { cabinet.reviewDraft?.text ?? "" }, set: { cabinet.reviewDraft?.text = $0 }), limit: Rules.reviewLimit, lines: 5)
            .authorStripe()
        Card(padding: 14) {
            Toggle(isOn: Binding(get: { cabinet.reviewDraft?.publishable ?? false }, set: { cabinet.reviewDraft?.publishable = $0 })) {
                VStack(alignment: .leading, spacing: 2) {
                    Text("Можно публиковать")
                    Text("Коуч сможет опубликовать отзыв в соцсетях с вашим именем. Выключить можно в любой момент.")
                        .font(.footnote).foregroundStyle(p.secondary)
                }
            }
            .tint(p.accent)
        }
        Button(d.isEdit ? "Сохранить" : "Отправить отзыв") {
            if cabinet.sendReview(d) { cabinet.reviewDraft = nil }
        }
        .buttonStyle(.primary)
        .disabled(d.stars == 0)
        if d.stars == 0 { Hint("Поставьте оценку от 1 до 5") } else { Hint("Отзыв увидит только коуч, с вашим именем. Изменить или удалить его можно в любой момент.") }
        Button("Отмена") {
            cabinet.reviewDraft = nil
            if !d.isEdit { dismiss() }
        }
        .foregroundStyle(p.accent).frame(minHeight: 44)
    }

    @ViewBuilder private func sent(_ r: Feedback, _ me: Client) -> some View {
        SectionHeader("Ваш отзыв")
        AuthorCard(.client) {
            VStack(alignment: .leading, spacing: 10) {
                Stars(r.stars, size: 20)
                if r.text.isEmpty { Text("Без текста").foregroundStyle(p.secondary) } else { LongText(r.text) }
                if let at = r.at { Text("Отправлен \(Fmt.stamp(at))").font(.footnote).foregroundStyle(p.secondary) }
                Text(r.publishable ? "Вы разрешили коучу публиковать отзыв" : "Отзыв видит только коуч, публиковать его нельзя")
                    .font(.footnote).foregroundStyle(p.secondary)
            }
        }
        if cabinet.rules.reviewPending(me) { Hint("Коуч просит обновить отзыв: нажмите «Изменить»", color: p.warning) }
        Button("Изменить") { cabinet.reviewDraft = ReviewDraft(r) }.buttonStyle(.secondary)
        Button("Удалить отзыв") { deleting = true }
            .foregroundStyle(p.danger).frame(maxWidth: .infinity, minHeight: 44)
            .confirmationDialog("Удалить отзыв?", isPresented: $deleting, titleVisibility: .visible) {
                Button("Удалить", role: .destructive) {
                    cabinet.deleteReview()
                    dismiss()
                }
                Button("Не удалять", role: .cancel) {}
            } message: {
                Text("Коуч больше его не увидит." + (me.reviewRequestedAt == nil ? " Написать новый можно, только когда коуч попросит." : ""))
            }
    }
}

// MARK: коуч

/// Отзыв в карточке клиента: сам отзыв, просьба или кнопка «Запросить отзыв».
public struct ClientReviewRow: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    let client: Client
    public init(_ client: Client) { self.client = client }

    public var body: some View {
        let review = cabinet.snapshot.review(of: client.id)
        if let review {
            NavigationLink(value: NoteRoute.clientReview(client.id)) { ReviewSummary(title: "Отзыв", review: review, showsDate: false) }
                .buttonStyle(.plain)
        }
        if cabinet.rules.reviewPending(client) {
            if review != nil { RowDivider() }
            ReviewPending(client: client)
        } else if review == nil {
            Button { cabinet.askReview(client.id) } label: {
                HStack {
                    Label("Запросить отзыв", systemImage: "star")
                    Spacer()
                }
                .foregroundStyle(p.accent).frame(minHeight: 46).contentShape(Rectangle())
            }
            .buttonStyle(.plain)
        }
    }
}

private struct ReviewPending: View {
    @Environment(Cabinet.self) private var cabinet
    let client: Client
    var body: some View {
        HStack(spacing: 12) {
            ValueRow(cabinet.snapshot.review(of: client.id) == nil ? "Отзыв запрошен" : "Попросили обновить отзыв",
                     subtitle: (client.reviewRequestedAt.map { Fmt.stamp($0) + " · " } ?? "") + "ждём ответа")
            Button("Отменить") { cabinet.cancelReviewRequest(client.id) }.buttonStyle(.mini).frame(width: 104)
        }
    }
}

private struct ReviewSummary: View {
    @Environment(\.palette) private var p
    let title: String
    let review: Feedback
    let showsDate: Bool
    var body: some View {
        HStack(alignment: .top, spacing: 8) {
            VStack(alignment: .leading, spacing: 6) {
                HStack(spacing: 8) {
                    Text(title)
                    NewTag(id: review.id)
                }
                HStack(spacing: 8) {
                    Stars(review.stars)
                    if review.publishable { Tag("Можно публиковать", color: p.success) }
                }
                Text(review.text.isEmpty ? "Без текста" : review.text).font(.subheadline).foregroundStyle(p.secondary)
                    .lineLimit(3).multilineTextAlignment(.leading)
                if showsDate, let at = review.at { Text(Fmt.stamp(at)).font(.footnote).foregroundStyle(p.tertiary) }
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            Image(systemName: "chevron.right").font(.footnote.weight(.semibold)).foregroundStyle(p.tertiary).padding(.top, 4)
        }
        .padding(.vertical, 11)
        .contentShape(Rectangle())
    }
}

/// «Отзывы» на вкладке «Клиенты».
public struct ReviewsLink: View {
    @Environment(Cabinet.self) private var cabinet
    public init() {}
    public var body: some View {
        let rules = cabinet.rules, n = rules.reviews().count, waiting = rules.reviewsAwaited().count
        Card(padding: 14) {
            NavigationLink(value: NoteRoute.reviews) {
                ValueRow("Отзывы", subtitle: n == 0 ? (waiting == 0 ? "Пока нет" : "Ждём ответа: \(waiting)")
                         : "\(n) \(Fmt.plural(n, "отзыв", "отзыва", "отзывов"))" + (waiting == 0 ? "" : ", ждём ещё \(waiting)"),
                         value: rules.averageStars().map { Rules.average($0) + " ★" } ?? "", showsChevron: true)
            }
            .buttonStyle(.plain)
        }
    }
}

/// Все отзывы коуча.
struct ReviewsScreen: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p

    var body: some View {
        let rules = cabinet.rules, list = rules.reviews(), waiting = rules.reviewsAwaited()
        Screen {
            if list.isEmpty && waiting.isEmpty {
                Card { EmptyState(icon: "star", title: "Отзывов пока нет",
                                  text: "Клиент может оставить отзыв, только когда вы попросите. Откройте карточку клиента и нажмите «Запросить отзыв».") }
            }
            if let average = rules.averageStars() {
                Card(padding: 18) {
                    HStack {
                        VStack(alignment: .leading, spacing: 4) {
                            Text(Rules.average(average)).font(.system(size: 34, weight: .semibold, design: .serif))
                            Text("Средняя оценка · \(list.count) \(Fmt.plural(list.count, "отзыв", "отзыва", "отзывов"))")
                                .font(.subheadline).foregroundStyle(p.secondary)
                        }
                        Spacer(minLength: 8)
                        Stars(Int(average.rounded()), size: 18)
                    }
                }
                .padding(.top, 8)
            }
            if !list.isEmpty {
                SectionHeader("Отзывы клиентов")
                RowsCard(list) { r in
                    NavigationLink(value: NoteRoute.clientReview(r.id)) { ReviewSummary(title: r.client.name, review: r.review, showsDate: true) }
                        .buttonStyle(.plain)
                }
                Hint("Клиент может изменить или удалить свой отзыв")
            }
            if !waiting.isEmpty {
                SectionHeader("Ждём отзыва")
                RowsCard(waiting, inset: 48) { c in
                    NavigationLink(value: PlaceRoute.client(c.id)) {
                        ListRow(c.name, subtitle: c.reviewRequestedAt.map { "Запрошен \(Fmt.stamp($0))" }) {
                            AvatarView(initials: Fmt.initials(c.name), size: 36)
                        }
                    }
                    .buttonStyle(.plain)
                }
                Hint("Клиент видит просьбу на главной. Отменить её можно в его карточке.")
            }
        }
        .navigationTitle("Отзывы")
        .inlineNavigationTitle()
        .onDisappear { cabinet.markRead { $0.kind == .review } }
    }
}

/// Отзыв одного клиента.
struct ClientReviewScreen: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    let clientId: String

    var body: some View {
        Screen {
            if let c = cabinet.snapshot.client(clientId) {
                Card(padding: 14) {
                    NavigationLink(value: PlaceRoute.client(c.id)) {
                        ListRow(c.name, subtitle: "Открыть карточку клиента") { AvatarView(initials: Fmt.initials(c.name), size: 40) }
                    }
                    .buttonStyle(.plain)
                }
                .padding(.top, 8)
                if let r = cabinet.snapshot.review(of: c.id) { content(r, c) } else {
                    Card { EmptyState(icon: "star", title: "Отзыва нет", text: "Клиент удалил отзыв или ещё не написал его") }
                }
            }
        }
        .navigationTitle("Отзыв")
        .inlineNavigationTitle()
        .onAppear { cabinet.markRead { $0.targetId == "rv-\(clientId)" } }
    }

    @ViewBuilder private func content(_ r: Feedback, _ c: Client) -> some View {
        AuthorCard(.client) {
            VStack(alignment: .leading, spacing: 10) {
                Stars(r.stars, size: 20)
                if r.text.isEmpty { Text("Клиент поставил оценку без текста").foregroundStyle(p.secondary) } else {
                    Text(r.text).lineSpacing(3).textSelection(.enabled)
                }
                if let at = r.at { Text(Fmt.stamp(at)).font(.footnote).foregroundStyle(p.secondary) }
            }
        }
        SectionHeader("Публикация")
        if r.publishable {
            Card { Label("Клиент разрешил публиковать отзыв в соцсетях", systemImage: "checkmark").foregroundStyle(p.success) }
            if !r.text.isEmpty {
                Button("Скопировать текст для поста") {
                    Clipboard.copy(Rules.post(r, by: c))
                    cabinet.notice = Notice("Текст отзыва скопирован")
                }
                .buttonStyle(.secondary)
            }
        } else {
            Card { Text("Клиент не давал разрешения публиковать отзыв. Без согласия отзыв видите только вы.").foregroundStyle(p.secondary) }
        }
        if cabinet.rules.reviewPending(c) {
            Card(padding: 14) { ReviewPending(client: c) }
        } else {
            Button("Попросить обновить отзыв") { cabinet.askReview(c.id) }.foregroundStyle(p.accent).frame(minHeight: 44)
            Hint("Например, через несколько месяцев работы. Клиент увидит просьбу на главной.")
        }
    }
}
