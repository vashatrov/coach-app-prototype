import SwiftUI
import Core
import DesignSystem
import SharedViews
import TasksFeature

/// «Обзор»: задания, цели в работе, что пришло от клиента.
struct OverviewSection: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    let client: Client
    let onGoals: () -> Void

    var body: some View {
        let rules = cabinet.rules
        CurrentTasks(clientId: client.id)

        let goals = rules.goals(of: client.id).filter { $0.status != .done }
        SectionHeader("Большие цели") { Button("Все цели", action: onGoals) }
        if goals.isEmpty {
            Card { Text("Активных целей нет").foregroundStyle(p.secondary) }
        } else {
            RowsCard(goals, inset: 36) { GoalRow($0) }
        }

        SectionHeader("От клиента")
        Card(padding: 14) {
            VStack(alignment: .leading, spacing: 0) {
                let diary = rules.diary(of: client.id)
                ValueRow("Дневник", subtitle: diary.first.map {
                    "\(diary.count) \(Fmt.plural(diary.count, "запись", "записи", "записей")), последняя \(rules.diaryDay($0.day).lowercased())"
                } ?? "Клиент пока не делился записями")
                RowDivider()
                review
                RowDivider()
                NavigationLink(value: CoachRoute.about(client.id)) {
                    ValueRow("Анкета и данные", subtitle: "Ответы, заметки о клиенте, статистика", showsChevron: true)
                }
                .buttonStyle(.plain)
            }
        }
    }

    @ViewBuilder private var review: some View {
        let r = cabinet.snapshot.review(of: client.id)
        let waiting = client.reviewRequestedAt.map { $0 > (r?.at ?? .distantPast) } ?? false
        if let r {
            VStack(alignment: .leading, spacing: 4) {
                HStack {
                    Text("Отзыв")
                    Spacer()
                    Text(String(repeating: "★", count: max(0, min(r.stars ?? 0, 5)))).foregroundStyle(p.accent)
                        .accessibilityLabel("\(r.stars ?? 0) из 5")
                }
                Text(r.text.isEmpty ? "Без текста" : r.text).font(.subheadline).foregroundStyle(p.secondary).lineLimit(3)
                if r.publishable { Tag("Можно публиковать", color: p.success) }
                if waiting { Text("Попросили обновить, ждём ответа").font(.footnote).foregroundStyle(p.secondary) }
            }
            .padding(.vertical, 11)
        } else {
            ValueRow("Отзыв", subtitle: waiting ? "Запрошен, ждём ответа" : "Пока нет")
        }
    }
}

/// «Сессии»: будущие, прошедшие, частота и оплата.
struct SessionsSection: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    let client: Client
    let onFrequency: () -> Void

    var body: some View {
        let all = cabinet.snapshot.sessions(of: client.id)
        let ahead = all.filter { $0.isActive && $0.date > cabinet.now }
        let before = Array(all.filter { $0.date <= cabinet.now }.reversed())
        SectionHeader("Запланированные")
        list(ahead, empty: "Будущих сессий нет")
        SectionHeader("Прошедшие" + (before.isEmpty ? "" : " · \(before.count)")) {
            if before.count > 5 { NavigationLink("Все", value: CoachRoute.sessions(clientId: client.id, past: true)) }
        }
        list(Array(before.prefix(5)), empty: "Пока ни одной")
        Card(padding: 14) {
            Button(action: onFrequency) { ValueRow("Частота встреч", value: Frequency.title(client.every), showsChevron: true) }
                .buttonStyle(.plain)
        }
        payment
    }

    @ViewBuilder private func list(_ sessions: [Session], empty: String) -> some View {
        if sessions.isEmpty {
            Card { Text(empty).foregroundStyle(p.secondary) }
        } else {
            RowsCard(sessions) { ClientSessionRow(session: $0) }
        }
    }

    @ViewBuilder private var payment: some View {
        let rules = cabinet.rules
        let use = rules.packageUse(of: client), debt = rules.debt(client)
        let packages = Array(use.packages.reversed().filter { use.left($0) > 0 || !$0.paid })
        let finished = use.packages.count - packages.count
        // Здесь и вопросы «Оплатил(а)?», и неоплаченное: всё, что можно отметить.
        let money = rules.toAskPayment(client).map(Rules.Decision.askPayment) + rules.unpaid(client).map(Rules.Decision.unpaid)
            + rules.unpaidPackages(client).map(Rules.Decision.unpaidPackage)
        SectionHeader("Оплата и пакеты" + (debt > 0 ? " · долг \(Fmt.rub(debt))" : ""))
        if packages.isEmpty && money.isEmpty && finished == 0 {
            Card { Text("Пакетов и долгов нет").foregroundStyle(p.secondary) }
        }
        if !packages.isEmpty { RowsCard(packages) { PackageRow($0, left: use.left($0), showsPrice: true) } }
        if finished > 0 { Card { ValueRow("Завершённых пакетов", value: "\(finished)") } }
        if !money.isEmpty { RowsCard(money) { DecisionRow(item: $0, client: client) } }
    }
}

/// Сессия в карточке клиента: время, статус, оплата и первая строка заметки.
struct ClientSessionRow: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    let session: Session

    var body: some View {
        NavigationLink(value: CoachRoute.session(session.id)) {
            HStack(spacing: 8) {
                content
                Image(systemName: "chevron.right").font(.footnote.weight(.semibold)).foregroundStyle(p.tertiary)
            }
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
    }

    private var content: some View {
        VStack(alignment: .leading, spacing: 5) {
            Text(Fmt.session(session, now: cabinet.now))
            let tags = SessionTag.list(for: session, cabinet)
            if !tags.isEmpty { HStack(spacing: 6) { ForEach(tags) { Tag($0.id, color: $0.color(p)) } } }
            if !note.isEmpty { Text(note).font(.subheadline).foregroundStyle(p.secondary).lineLimit(1) }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(.vertical, 10)
    }

    private var note: String {
        [session.comment.isEmpty ? "" : "«\(session.comment)»",
         Fmt.firstLine(cabinet.snapshot.note(.coachSession, session: session.id)?.text ?? "")]
            .filter { !$0.isEmpty }.joined(separator: " ")
    }
}

struct NotesSection: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    let client: Client

    var body: some View {
        let notes = cabinet.rules.noteEntries(of: client.id)
        if notes.isEmpty {
            Card { Text("Заметок пока нет").foregroundStyle(p.secondary) }
        } else {
            RowsCard(notes) { n in
                VStack(alignment: .leading, spacing: 3) {
                    Text(n.title.isEmpty ? Fmt.firstLine(n.text) : n.title).lineLimit(1)
                    if !n.title.isEmpty && !n.text.isEmpty {
                        Text(Fmt.firstLine(n.text)).font(.subheadline).foregroundStyle(p.secondary).lineLimit(1)
                    }
                    Text(n.label + (n.sent ? " · отправлено" : "")).font(.footnote).foregroundStyle(n.fromClient ? p.client : p.secondary)
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(.vertical, 10)
            }
        }
    }
}

/// «Данные»: контакты, заметка о клиенте, анкета и статистика.
struct AboutClientView: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    let clientId: String
    @State private var text = ""
    @State private var loaded = false
    @FocusState private var editing: Bool

    private var saved: String { cabinet.snapshot.about(clientId)?.text ?? "" }

    var body: some View {
        Screen {
            if let c = cabinet.snapshot.client(clientId) {
                if !c.contact.isEmpty || !c.timeZone.isEmpty {
                    SectionHeader("Контакты")
                    Card(padding: 14) {
                        VStack(spacing: 0) {
                            if !c.contact.isEmpty { ValueRow("Связь", value: c.contact).textSelection(.enabled) }
                            if !c.timeZone.isEmpty { ValueRow("Часовой пояс", value: Fmt.zoneNow(c.timeZone, now: cabinet.now)) }
                        }
                    }
                }
                SectionHeader("Заметка о клиенте")
                TextField("Имена близких, работа, договорённости", text: $text, axis: .vertical)
                    .lineLimit(4...)
                    .focused($editing)
                    .padding(.vertical, 12)
                    .fieldStyle()
                Text("Видите только вы").font(.footnote).foregroundStyle(p.secondary).frame(maxWidth: .infinity, alignment: .leading)
                intake
                stats
            }
        }
        .scrollDismissesKeyboard(.interactively)
        .navigationTitle("Данные")
        .inlineNavigationTitle()
        .toolbar {
            if editing { ToolbarItem(placement: .confirmationAction) { Button("Готово") { editing = false } } }
        }
        .onAppear {
            if !loaded {
                text = saved
                loaded = true
            }
        }
        .onChange(of: saved) { if !editing { text = saved } }
        .onChange(of: editing) { if !editing { save() } }
        .onDisappear(perform: save)
    }

    private func save() {
        guard loaded, text != saved else { return }
        cabinet.perform(Action.saveAbout(text, of: clientId, in: cabinet.snapshot))
    }

    @ViewBuilder private var intake: some View {
        let profile = cabinet.snapshot.profile
        let answers = cabinet.snapshot.intake(of: clientId).flatMap { $0.sent ? $0.answers : nil }
        if answers != nil || (profile.intakeOn && !profile.questions.isEmpty) {
            SectionHeader("Анкета знакомства")
            if let answers {
                RowsCard(profile.questions) { q in
                    VStack(alignment: .leading, spacing: 4) {
                        Text(q.text).font(.subheadline).foregroundStyle(p.secondary)
                        Text(answers[q.id].flatMap { $0.isEmpty ? nil : $0 } ?? "Без ответа").textSelection(.enabled)
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(.vertical, 10)
                }
            } else {
                Card { Text("Клиент ещё не заполнил анкету").foregroundStyle(p.secondary) }
            }
        }
    }

    @ViewBuilder private var stats: some View {
        SectionHeader("Статистика")
        StatsGrid(cabinet.rules.stats(of: clientId))
    }
}
