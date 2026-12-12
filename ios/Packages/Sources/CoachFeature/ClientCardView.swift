import SwiftUI
import Core
import DesignSystem
import SharedViews
import TasksFeature

/// Карточка клиента: шапка, быстрые действия, запись и пакет, четыре раздела.
struct ClientCardView: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    let clientId: String

    enum Section: String, CaseIterable, Identifiable {
        case overview = "Обзор", sessions = "Сессии", goals = "Цели", notes = "Заметки"
        var id: String { rawValue }
    }
    @State private var section: Section = .overview
    @State private var booking = false
    @State private var addingTask = false
    @State private var addingGoal = false
    @State private var choosingFrequency = false
    @State private var archiving = false
    @State private var invite: Invite?
    @State private var inviting = false

    struct Invite: Identifiable {
        let code: String
        var id: String { code }
    }

    var body: some View {
        if let c = cabinet.snapshot.client(clientId) {
            content(c)
        } else {
            Screen { Card { EmptyState(icon: "person.slash", title: "Клиент не найден") } }
        }
    }

    private func content(_ c: Client) -> some View {
        let rules = cabinet.rules
        return Screen {
            header(c)
            quickActions(c)
            if c.isArchived { archivedCard(c) }
            decisions(c, rules)
            status(c, rules)
            Picker("", selection: $section) {
                ForEach(Section.allCases) { Text($0.rawValue).tag($0) }
            }
            .pickerStyle(.segmented)
            .padding(.top, 4)
            switch section {
            case .overview: OverviewSection(client: c, onGoals: { section = .goals })
            case .sessions: SessionsSection(client: c, onFrequency: { choosingFrequency = true })
            case .goals: CoachGoals(clientId: c.id)
            case .notes: NotesSection(client: c)
            }
        }
        .inlineNavigationTitle()
        .toolbar {
            ToolbarItem(placement: .primaryAction) { menu(c) }
        }
        .confirmationDialog("Как часто встречаетесь?", isPresented: $choosingFrequency, titleVisibility: .visible) {
            ForEach(Frequency.choices, id: \.self) { v in
                Button(Frequency.title(v) + (c.every == v ? " ✓" : "")) {
                    cabinet.perform(Action.setFrequency(c, v), notice: "Частота: \(Frequency.title(v).lowercased())")
                }
            }
            Button("Отмена", role: .cancel) {}
        } message: {
            Text("Через час после сессии, если следующей записи нет, клиент увидит предложение записаться через этот срок, а вы получите напоминание.")
        }
        .confirmationDialog("Убрать клиента в архив?", isPresented: $archiving, titleVisibility: .visible) {
            Button("Убрать в архив", role: .destructive) {
                cabinet.perform(Action.setArchived(c, true), notice: "\(c.firstName) в архиве", undo: c.change)
            }
            Button("Отмена", role: .cancel) {}
        } message: {
            Text(archiveText(c, rules))
        }
        .sheet(isPresented: $booking) { BookingSheet(clientId: c.id) }
        .sheet(isPresented: $addingTask) { NewTaskSheet(clientId: c.id) }
        .sheet(isPresented: $addingGoal) { NewGoalSheet(clientId: c.id) }
        .keepsTicked()
        .sheet(item: $invite) { InviteView(code: $0.code, name: c.firstName) }
        .onAppear { cabinet.markRead { $0.clientId == clientId } }
        .onChange(of: cabinet.feed.events.count) { cabinet.markRead { $0.clientId == clientId } }
    }

    private func archiveText(_ c: Client, _ rules: Rules) -> String {
        let ahead = cabinet.snapshot.sessions(of: c.id).filter { $0.isActive && $0.date > cabinet.now }.count
        return "Клиент пропадёт с главной и из списка. Сессии, цели, задания и заметки сохранятся, вернуть клиента можно из архива."
            + (ahead > 0 ? " Будущие записи (\(ahead)) останутся в календаре, отмените их отдельно, если нужно." : "")
    }

    private func menu(_ c: Client) -> some View {
        Menu {
            Button("Частота встреч", systemImage: "repeat") { choosingFrequency = true }
            Button("Пригласить", systemImage: "link") { openInvite(c) }
            if c.isArchived {
                Button("Вернуть из архива", systemImage: "archivebox") { restore(c) }
            } else {
                Button("Убрать в архив", systemImage: "archivebox", role: .destructive) { archiving = true }
            }
        } label: {
            if inviting { ProgressView() } else { Image(systemName: "ellipsis").frame(width: 36, height: 36) }
        }
        .accessibilityLabel("Ещё")
    }

    private func restore(_ c: Client) {
        cabinet.perform(Action.setArchived(c, false), notice: "\(c.firstName) снова в списке клиентов")
    }

    private func openInvite(_ c: Client) {
        guard !inviting else { return }
        if let code = cabinet.snapshot.links[c.id] {
            invite = Invite(code: code)
            return
        }
        inviting = true
        Task {
            defer { inviting = false }
            do {
                invite = Invite(code: try await cabinet.actions.invite(c.id))
            } catch {
                cabinet.notice = Notice("Не удалось создать приглашение", isError: true)
            }
        }
    }

    // MARK: верх карточки

    private func header(_ c: Client) -> some View {
        let contact = [c.contact, Fmt.zone(c.timeZone, now: cabinet.now)].filter { !$0.isEmpty }.joined(separator: " · ")
        return VStack(spacing: 8) {
            AvatarView(initials: Fmt.initials(c.name), size: 76)
            Text(c.name).font(.screenTitle).multilineTextAlignment(.center)
            if !contact.isEmpty {
                Text(contact).font(.subheadline).foregroundStyle(p.secondary).multilineTextAlignment(.center)
            }
        }
        .frame(maxWidth: .infinity)
    }

    private func quickActions(_ c: Client) -> some View {
        HStack(spacing: 10) {
            Button { booking = true } label: { quick("Записать", "calendar.badge.plus") }
            Button { addingTask = true } label: { quick("Задание", "checklist") }
            Button { addingGoal = true } label: { quick("Цель", "target") }
            NavigationLink(value: CoachRoute.about(c.id)) { quick("Данные", "person.text.rectangle") }
        }
        .buttonStyle(.plain)
    }

    private func quick(_ title: String, _ icon: String) -> some View {
        VStack(spacing: 7) {
            Image(systemName: icon).font(.title3).foregroundStyle(p.accent).frame(height: 24)
            Text(title).font(.caption.weight(.medium)).lineLimit(1).minimumScaleFactor(0.8)
        }
        .frame(maxWidth: .infinity, minHeight: 68)
        .background(p.card, in: RoundedRectangle(cornerRadius: 16, style: .continuous))
        .contentShape(Rectangle())
    }

    private func archivedCard(_ c: Client) -> some View {
        Card {
            HStack {
                Text(c.archivedAt.map { $0 == .distantPast ? "В архиве" : "В архиве с \(Fmt.shortDay($0))" } ?? "")
                Spacer()
                Button("Вернуть") { restore(c) }.buttonStyle(.miniPrimary).frame(width: 110)
            }
        }
    }

    @ViewBuilder private func decisions(_ c: Client, _ rules: Rules) -> some View {
        let items = rules.requests(of: c.id).map(Rules.Decision.request) + (rules.rebook(c).map { [.rebook($0)] } ?? [])
        if !items.isEmpty {
            RowsCard(items) { DecisionRow(item: $0, client: c) }
        }
    }

    private func status(_ c: Client, _ rules: Rules) -> some View {
        let use = rules.packageUse(of: c)
        return Card(padding: 14) {
            VStack(alignment: .leading, spacing: 0) {
                if let s = rules.next(of: c.id) {
                    NavigationLink(value: CoachRoute.session(s.id)) { ListRow(Fmt.session(s, now: cabinet.now),
                            subtitle: s.place + " · " + (s.status == .pending ? "ждёт подтверждения" : s.visit != nil ? "придёт" : "подтверждена")) {
                        Image(systemName: "clock").foregroundStyle(p.accent).frame(width: 24)
                    } }
                    .buttonStyle(.plain)
                } else {
                    ListRow("Нет записи", showsChevron: false) {
                        Image(systemName: "clock").foregroundStyle(p.tertiary).frame(width: 24)
                    }
                }
                if let k = use.active.first {
                    RowDivider()
                    PackageRow(k, left: use.left(k))
                }
            }
        }
    }
}

/// Ссылка-приглашение.
struct InviteView: View {
    @Environment(\.palette) private var p
    @Environment(\.dismiss) private var dismiss
    let code: String
    let name: String

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 16) {
                    Text("Отправьте ссылку в мессенджере: \(name) увидит только свои задания, цели и запись к вам.")
                        .foregroundStyle(p.secondary)
                        .frame(maxWidth: .infinity, alignment: .leading)
                    LinkCard(Codes.inviteLink(code), shares: true)
                }
                .padding(20)
            }
            .screenBackground()
            .navigationTitle("Приглашение")
            .inlineNavigationTitle()
            .toolbar { ToolbarItem(placement: .confirmationAction) { Button("Готово") { dismiss() } } }
        }
        .presentationDetents([.medium])
    }
}
