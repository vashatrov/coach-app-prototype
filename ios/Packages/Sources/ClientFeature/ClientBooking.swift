import SwiftUI
import Core
import DesignSystem
import SharedViews
import TasksFeature
import NotesFeature

/// Что клиент делает с записью: новая или изменить существующую.
enum ClientSheet: Identifiable, Hashable {
    case book(Rules.Slot?)
    /// `declining`: нажали «Не приду».
    case change(String, declining: Bool)
    /// Сразу выбрать другое время вместо предложенного.
    case move(String)
    var id: Self { self }
}

extension View {
    func clientSheet(_ sheet: Binding<ClientSheet?>) -> some View {
        self.sheet(item: sheet) { s in
            NavigationStack {
                switch s {
                case .book(let slot): BookingView(moving: nil, slot: slot, close: { sheet.wrappedValue = nil })
                case .move(let id): BookingView(moving: id, close: { sheet.wrappedValue = nil })
                case .change(let id, let declining): ChangeView(sessionId: id, declining: declining, close: { sheet.wrappedValue = nil })
                }
            }
            .presentationDragIndicator(.visible)
        }
    }
}

extension Session {
    /// Статус сессии словами для клиента.
    var clientStatus: String {
        switch status {
        case .pending: return waitsClient ? "коуч предлагает это время" : "ждёт подтверждения коуча"
        case .declined: return declinedBy == "client" ? "вы отклонили" : was == "confirmed" ? "коуч отменил сессию" : "коуч не смог в это время"
        case .cancelled: return late ? "поздняя отмена" : "отменена"
        case .confirmed: return createdBy == .coach ? "коуч записал вас" : "подтверждена"
        }
    }
}

/// Запись или перенос: длительность, день, время, формат, комментарий.
struct BookingView: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    let moving: String?
    /// Открыт из «Изменить запись»: назад ведёт стрелка.
    let pushed: Bool
    let reason: String
    let close: () -> Void

    @State private var duration = 0
    @State private var key: String?
    @State private var start: Int?
    @State private var online = true
    @State private var comment = ""
    @State private var loaded = false
    @State private var confirming = false
    @State private var error: String?

    init(moving: String?, pushed: Bool = false, reason: String = "", slot: Rules.Slot? = nil, close: @escaping () -> Void) {
        self.moving = moving
        self.pushed = pushed
        self.reason = reason
        self.close = close
        _key = State(initialValue: slot?.key)
        _start = State(initialValue: slot?.minute)
    }

    private var session: Session? { cabinet.snapshot.session(moving) }
    private var date: Date? { key.flatMap { k in start.flatMap { Rules.Slot(key: k, minute: $0).date() } } }

    var body: some View {
        let rules = cabinet.rules
        let days = loaded ? rules.bookingCalendar(duration: duration, skip: moving) : []
        let starts = days.first { $0.key == key }?.starts ?? []
        ScrollView {
            VStack(spacing: 14) {
                if let s = session { Hint("Сейчас: \(Fmt.dated(s))") }
                if rules.bookingDurations.count > 1 { durations(rules) }
                if days.contains(where: { !$0.starts.isEmpty }) {
                    SectionHeader("День")
                    strip(days)
                    SectionHeader(key.flatMap { DayKey.date($0) }.map { "Время, \(Fmt.date($0))" } ?? "Время")
                    if starts.isEmpty {
                        Card { Text("В этот день свободного времени нет").foregroundStyle(p.secondary) }
                    } else {
                        TimeGrid(starts, selected: $start)
                    }
                    SectionHeader("Формат")
                    PlacePicker($online)
                    Hint(online ? "Коуч пришлёт ссылку на видеозвонок." : "Очную встречу коуч подтверждает отдельно: место и время.")
                    SectionHeader("Комментарий")
                    TextBox("О чём хотите поговорить, необязательно", $comment)
                } else if loaded {
                    Card { EmptyState(icon: "calendar", title: "Свободных окон нет", text: "Коуч ещё не открыл запись или всё уже занято. Загляните позже.") }
                }
            }
            .padding(.horizontal, 20)
            .padding(.vertical, 12)
        }
        .scrollDismissesKeyboard(.interactively)
        .safeAreaInset(edge: .bottom) {
            VStack(spacing: 10) {
                if let error { Text(error).font(.subheadline).foregroundStyle(p.danger).frame(maxWidth: .infinity, alignment: .leading) }
                Button(date.map { "\(moving == nil ? "Записаться" : "Перенести") на \(Fmt.shortDay($0)), \(Fmt.time($0))" } ?? "Выберите время") { confirming = true }
                    .buttonStyle(.primary)
                    .disabled(date == nil)
            }
            .padding(.horizontal, 20)
            .padding(.vertical, 12)
            .background(p.background)
        }
        .screenBackground()
        .navigationTitle(moving == nil ? "Запись на сессию" : "Новое время")
        .inlineNavigationTitle()
        .toolbar { if !pushed { ToolbarItem(placement: .cancellationAction) { Button("Закрыть", action: close) } } }
        .confirmationDialog(moving == nil ? "Записаться на сессию?" : "Перенести сессию?", isPresented: $confirming, titleVisibility: .visible) {
            Button(moving == nil ? "Отправить запрос" : "Перенести", action: send)
            Button("Отмена", role: .cancel) {}
        } message: {
            Text("\(date.map { Fmt.when($0, now: cabinet.now) } ?? ""), \(Fmt.duration(duration)), \(online ? "онлайн" : "очно"). Коуч получит запрос и подтвердит время.")
        }
        .onAppear(perform: load)
        .onChange(of: duration) { if loaded { refit() } }
        .onChange(of: key) { if loaded { refit() } }
    }

    private func load() {
        guard !loaded else { return }
        let rules = cabinet.rules
        duration = session?.duration ?? rules.space.profile.duration
        if !rules.bookingDurations.contains(duration) { duration = rules.space.profile.duration }
        online = session?.online ?? true
        comment = session?.comment ?? ""
        if key == nil { key = firstDay() }
        loaded = true
    }

    private func firstDay() -> String? {
        cabinet.rules.bookingCalendar(duration: duration, skip: moving).first { !$0.starts.isEmpty }?.key
    }

    /// Поменяли день или длительность: время могло стать занятым.
    private func refit() {
        error = nil
        guard let key else { return }
        let starts = cabinet.rules.freeStarts(on: key, duration: duration, skip: moving)
        if let start, !starts.contains(start) { self.start = nil }
        if starts.isEmpty { self.key = firstDay() ?? key }
    }

    private func durations(_ rules: Rules) -> some View {
        HStack(spacing: 8) {
            ForEach(rules.bookingDurations, id: \.self) { d in
                let price = rules.singlePrice(d)
                Button { duration = d } label: {
                    VStack(spacing: 2) {
                        Text(Fmt.duration(d))
                        if price > 0 { Text(Fmt.rub(price)).font(.caption).opacity(0.8) }
                    }
                    .padding(.vertical, 8)
                }
                .buttonStyle(ChipStyle(selected: duration == d))
            }
        }
    }

    private func strip(_ days: [(key: String, starts: [Int])]) -> some View {
        ScrollViewReader { proxy in
            ScrollView(.horizontal) {
                HStack(spacing: 8) {
                    ForEach(days, id: \.key) { day in
                        Button { key = day.key } label: {
                            VStack(spacing: 2) {
                                Text(Weekday.names[DayKey.weekday(day.key) ?? 0]).font(.caption2)
                                Text("\(Int(day.key.suffix(2)) ?? 0)").font(.system(size: 17, weight: .semibold))
                            }
                            .frame(width: 46)
                            .padding(.vertical, 8)
                        }
                        .buttonStyle(ChipStyle(selected: key == day.key))
                        .disabled(day.starts.isEmpty)
                        .opacity(day.starts.isEmpty ? 0.35 : 1)
                        .accessibilityLabel(DayKey.date(day.key).map(Fmt.longDay) ?? "")
                        .id(day.key)
                    }
                }
            }
            .scrollIndicators(.hidden)
            .onAppear { if let key { proxy.scrollTo(key, anchor: .center) } }
        }
    }

    private func send() {
        guard let key, let start else { return }
        cabinet.now = Date()
        let slot = Rules.Slot(key: key, minute: start), rules = cabinet.rules
        let change = session.map {
            Action.move($0, to: slot, duration: duration, online: online, comment: comment, reason: reason, rules: rules)
        } ?? (moving == nil ? Action.request(slot, duration: duration, online: online, comment: comment, rules: rules) : nil)
        guard let change else {
            error = "Это время уже занято, выберите другое"
            self.start = nil
            return
        }
        cabinet.perform(change, notice: moving == nil ? "Запрос отправлен коучу" : "Запрос на перенос отправлен")
        close()
    }
}

/// «Изменить запись» и «Не приду»: перенос, отмена, правило 24 часов, причина.
struct ChangeView: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    let sessionId: String
    let declining: Bool
    let close: () -> Void
    @State private var reason = ""
    @State private var cancelling = false

    var body: some View {
        let s = cabinet.snapshot.session(sessionId)
        ScrollView {
            VStack(spacing: 14) {
                if let s, cabinet.rules.canChange(s) {
                    content(s)
                } else {
                    Card { EmptyState(icon: "calendar", title: "Эту запись уже нельзя изменить", text: "Она прошла или отменена.") }
                }
            }
            .padding(.horizontal, 20)
            .padding(.vertical, 12)
        }
        .scrollDismissesKeyboard(.interactively)
        .screenBackground()
        .navigationTitle(declining ? "Не приду" : "Изменить запись")
        .inlineNavigationTitle()
        .toolbar { ToolbarItem(placement: .cancellationAction) { Button("Закрыть", action: close) } }
    }

    @ViewBuilder private func content(_ s: Session) -> some View {
        let rule = cabinet.rules.changeRule(s), pending = s.status == .pending
        if declining { Hint("Не получается прийти? Перенесите сессию или отмените её. Коуч сразу узнает.") }
        Card {
            VStack(alignment: .leading, spacing: 4) {
                Text(Fmt.session(s, now: cabinet.now)).font(.cardTitle)
                Text("\(Fmt.duration(s.duration)) · \(s.place.lowercased()) · \(s.clientStatus)").font(.subheadline).foregroundStyle(p.secondary)
            }
        }
        Card(padding: 14) {
            Label { Text(rule.text).font(.subheadline).fixedSize(horizontal: false, vertical: true) } icon: {
                Image(systemName: rule.isLate ? "exclamationmark.triangle" : "info.circle")
            }
            .foregroundStyle(rule.isLate ? p.danger : p.secondary)
        }
        SectionHeader("Причина")
        TextBox("Необязательно. Например: заболел, срочная командировка", $reason, limit: Rules.reasonLimit, lines: 2)
        NavigationLink("Перенести на другое время") { BookingView(moving: s.id, pushed: true, reason: reason, close: close) }
            .buttonStyle(.primary)
        Button(pending ? "Отменить запрос" : "Отменить сессию") { cancelling = true }
            .font(.body.weight(.medium))
            .foregroundStyle(p.danger)
            .frame(minHeight: 44)
            .confirmationDialog(pending ? "Отменить запрос?" : "Отменить сессию?", isPresented: $cancelling, titleVisibility: .visible) {
                Button(pending ? "Отменить запрос" : "Отменить сессию", role: .destructive) {
                    cabinet.now = Date()
                    cabinet.perform(Action.cancel(s, reason: reason, rules: cabinet.rules), notice: pending ? "Запрос отменён" : "Сессия отменена")
                    close()
                }
                Button("Не отменять", role: .cancel) {}
            } message: {
                Text(Fmt.session(s, now: cabinet.now) + (rule.isLate ? ". До начала меньше 24 часов, отмена будет поздней." : ". Время освободится, коуч увидит отмену."))
            }
    }
}

/// Ответ на предложение коуча: подтвердить, отклонить, другое время.
struct OfferButtons: View {
    @Environment(Cabinet.self) private var cabinet
    let session: Session
    @Binding var sheet: ClientSheet?
    @State private var rejecting = false

    var body: some View {
        VStack(spacing: 8) {
            HStack(spacing: 8) {
                Button("Отклонить") { rejecting = true }.buttonStyle(.mini)
                Button("Подтвердить") { cabinet.perform(Action.accept(session), notice: "Сессия подтверждена") }.buttonStyle(.miniPrimary)
            }
            Button("Другое время") { sheet = .move(session.id) }.buttonStyle(.mini)
        }
        .confirmationDialog("Отклонить предложение?", isPresented: $rejecting, titleVisibility: .visible) {
            Button("Отклонить", role: .destructive) { cabinet.perform(Action.reject(session), notice: "Вы отклонили предложение") }
            Button("Не отклонять", role: .cancel) {}
        } message: {
            Text("\(Fmt.session(session, now: cabinet.now)). Время освободится, коуч увидит, что вы отказались.")
        }
    }
}

/// Экран своей сессии у клиента.
struct ClientSessionView: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    @Environment(\.dismiss) private var dismiss
    let sessionId: String
    @State private var sheet: ClientSheet?
    @State private var comment = ""

    var body: some View {
        Screen {
            if let s = cabinet.snapshot.session(sessionId) { content(s) } else {
                Card { EmptyState(icon: "calendar", title: "Этой записи больше нет") }
            }
        }
        .scrollDismissesKeyboard(.interactively)
        .navigationTitle("Сессия")
        .inlineNavigationTitle()
        .clientSheet($sheet)
        .keepsTicked()
        .onAppear { cabinet.markRead { $0.targetId == sessionId } }
        .onChange(of: cabinet.feed.events.count) { cabinet.markRead { $0.targetId == sessionId } }
    }

    @ViewBuilder private func content(_ s: Session) -> some View {
        let rules = cabinet.rules, past = s.isPast(cabinet.now)
        Card(padding: 18) {
            VStack(alignment: .leading, spacing: 8) {
                Text(Fmt.session(s, now: cabinet.now)).font(.cardTitle)
                Text("\(Fmt.duration(s.duration)) · \(s.place.lowercased())" + (payment(s).map { " · \($0)" } ?? "")).font(.subheadline).foregroundStyle(p.secondary)
                if s.noShow {
                    Tag("Вы не пришли", color: p.danger)
                } else if !past {
                    Tag(Fmt.capitalized(s.clientStatus), color: s.status == .pending ? p.warning : s.status == .confirmed ? p.success : nil)
                }
                if let from = s.editedFrom { Text("Коуч исправил время, было \(Fmt.stamp(from))").font(.footnote).foregroundStyle(p.secondary) }
                if !s.reason.isEmpty { Text("Причина: «\(s.reason)»").font(.footnote).foregroundStyle(p.secondary) }
                if s.status == .confirmed && !past {
                    if s.visit != nil {
                        Label("Вы подтвердили, что придёте", systemImage: "checkmark").font(.subheadline).foregroundStyle(p.success)
                    } else if rules.needsVisit(s) {
                        VisitButtons(session: s, sheet: $sheet).padding(.top, 4)
                    }
                }
                if s.waitsClient && s.date > cabinet.now { OfferButtons(session: s, sheet: $sheet).padding(.top, 4) }
            }
        }
        .padding(.top, 8)
        if !s.preparation.isEmpty && !past { TextSection("Что подготовить к сессии", s.preparation, by: .coach) }

        let ask = s.status == .pending && !s.waitsClient && s.date > cabinet.now
        if ask {
            SectionHeader("Ваш комментарий")
            AutoSaveField("О чём хотите поговорить", text: $comment, saved: s.comment, limit: Rules.textLimit, lines: 2) { text in
                if let current = cabinet.snapshot.session(s.id) { cabinet.perform(Action.setComment(current, text)) }
            }
        } else if !s.comment.isEmpty {
            TextSection("Ваш комментарий", s.comment, by: .client)
        }
        ReactionLine(s.commentReactions, from: "Коуч")

        if s.status == .confirmed || s.status == .pending {
            OtherNotes(s)
            OwnNotes(s)
        }
        if past || cabinet.snapshot.tasks.contains(where: { $0.sessionId == s.id }) { SessionTasks(s) }

        if rules.canChange(s) {
            Button("Изменить запись") { sheet = .change(s.id, declining: false) }.buttonStyle(.secondary)
        }
        if s.status == .declined && s.date > cabinet.now {
            Button("Выбрать другое время") { sheet = .book(nil) }.buttonStyle(.primary)
            Button("Убрать из списка") {
                cabinet.hide(s.id)
                dismiss()
            }
            .font(.body.weight(.medium)).foregroundStyle(p.accent).frame(minHeight: 44)
        }
    }

    private func payment(_ s: Session) -> String? {
        guard s.isPast(cabinet.now), let me = cabinet.me else { return nil }
        if let used = cabinet.rules.packageUse(of: me).bySession[s.id] { return "\(used.index)-я из \(used.package.count) в пакете" }
        switch s.payment {
        case .paid: return "оплачена"
        case .unpaid: return "не оплачена"
        case .free: return "бесплатно"
        case nil: return nil
        }
    }
}
