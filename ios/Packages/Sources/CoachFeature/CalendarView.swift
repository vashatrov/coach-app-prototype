import SwiftUI
import Core
import DesignSystem
import SharedViews

/// «Календарь»: лента недели сверху, под ней день списком: сессии, свободные окна, занятое время.
struct CalendarView: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    let onProfile: () -> Void

    @State private var key = DayKey.of(Date())
    @State private var week: String? = DayKey.monday(of: DayKey.of(Date()))
    @State private var sheet: DaySheet?

    /// Полгода назад и год вперёд.
    private static let weeks: [String] = {
        let monday = DayKey.monday(of: DayKey.of(Date()))
        return (-26...52).map { DayKey.adding($0 * 7, to: monday) }
    }()

    var body: some View {
        let rules = cabinet.rules
        let today = DayKey.of(cabinet.now)
        Screen {
            ScreenHeader("Календарь", subtitle: DayKey.date(key).map(Fmt.monthYear)) {
                if key != today {
                    Button("Сегодня") { select(today) }.font(.subheadline.weight(.medium)).foregroundStyle(p.accent)
                }
                ProfileButton(initials: Fmt.initials(cabinet.myName), action: onProfile)
            }
            strip(rules, today)
            DayView(agenda: rules.agenda(key), sheet: $sheet)
        }
        .hiddenNavigationBar()
        .sheet(item: $sheet) { s in
            switch s {
            case .book(let key, let minute): BookingSheet(key: key, minute: minute)
            case .hours(let key): DayHoursSheet(key: key)
            case .busy(let key, let minute): BusySheet(key: key, minute: minute)
            }
        }
    }

    private func select(_ day: String) {
        key = day
        withAnimation { week = DayKey.monday(of: day) }
    }

    private func strip(_ rules: Rules, _ today: String) -> some View {
        ScrollView(.horizontal) {
            LazyHStack(spacing: 0) {
                ForEach(Self.weeks, id: \.self) { monday in
                    HStack(spacing: 0) {
                        ForEach(0..<7, id: \.self) { i in cell(DayKey.adding(i, to: monday), i, rules, today) }
                    }
                    .containerRelativeFrame(.horizontal)
                }
            }
            .scrollTargetLayout()
        }
        .scrollTargetBehavior(.paging)
        .scrollPosition(id: $week)
        .scrollIndicators(.hidden)
        .frame(height: 74)
        .onChange(of: week) {
            // Пролистали неделю: остаёмся на том же дне недели.
            guard let week, DayKey.monday(of: key) != week else { return }
            key = DayKey.adding(DayKey.weekday(key) ?? 0, to: week)
        }
    }

    private func cell(_ day: String, _ i: Int, _ rules: Rules, _ today: String) -> some View {
        let selected = day == key, off = rules.workDay(day) == nil
        let sessions = rules.activeSessions(on: day)
        return Button { key = day } label: {
            VStack(spacing: 5) {
                Text(Weekday.names[i]).font(.caption2.weight(.medium)).foregroundStyle(p.secondary)
                Text("\(Int(day.suffix(2)) ?? 0)")
                    .font(.system(size: 17, weight: selected || day == today ? .semibold : .regular))
                    .foregroundStyle(selected ? p.onAccent : day == today ? p.accent : off ? p.tertiary : p.text)
                    .frame(width: 36, height: 36)
                    .background(selected ? p.accent : .clear, in: Circle())
                HStack(spacing: 3) {
                    ForEach(0..<min(sessions.count, 3), id: \.self) { _ in Circle().fill(p.accent).frame(width: 4, height: 4) }
                }
                .frame(height: 4)
            }
            .frame(maxWidth: .infinity)
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityLabel(DayKey.date(day).map(Fmt.longDay) ?? day)
        .accessibilityValue(sessions.isEmpty ? (off ? "Выходной" : "") : "\(sessions.count) \(Fmt.plural(sessions.count, "сессия", "сессии", "сессий"))")
        .accessibilityAddTraits(selected ? .isSelected : [])
    }
}

enum DaySheet: Identifiable, Hashable {
    case book(String, Int?)
    case hours(String)
    case busy(String, Int)
    var id: Self { self }
}

private struct DayView: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    let agenda: Rules.Agenda
    @Binding var sheet: DaySheet?

    var body: some View {
        let free = agenda.items.contains { if case .free = $0 { return true } else { return false } }
        HStack(alignment: .center) {
            VStack(alignment: .leading, spacing: 2) {
                Text(title).font(.cardTitle)
                Text(subtitle).font(.subheadline).foregroundStyle(p.secondary)
            }
            Spacer(minLength: 8)
            menu
        }
        .padding(.top, 4)

        if agenda.isFull && !agenda.isPast {
            Card(padding: 14) {
                Label("Лимит \(Fmt.duration(agenda.limit)) набран. Клиенты не могут записаться, вы можете.", systemImage: "checkmark.seal")
                    .font(.subheadline)
                    .foregroundStyle(p.secondary)
            }
        }
        if !items.isEmpty {
            RowsCard(items, inset: 70) { row($0) }
        }
        if agenda.isOff {
            Card {
                EmptyState(icon: "cup.and.saucer", title: "Выходной",
                           text: agenda.isPast ? nil : "Клиенты не могут записаться на этот день")
            }
        } else if items.isEmpty || (!free && !agenda.isPast && !agenda.isFull) {
            Card { Text(agenda.isPast ? "Сессий не было" : "Свободных окон больше нет").foregroundStyle(p.secondary) }
        }
        if !agenda.isPast {
            Button { sheet = .book(agenda.key, nil) } label: { Label("Записать на другое время", systemImage: "plus") }
                .buttonStyle(.secondary)
        }
    }

    /// В прошедшем дне перерыв уже не важен.
    private var items: [Rules.AgendaItem] {
        agenda.isPast ? agenda.items.filter { if case .lunch = $0 { return false } else { return true } } : agenda.items
    }

    private var firstFree: Int? {
        agenda.items.lazy.compactMap { if case .free(let a, _, _) = $0 { return a } else { return nil } }.first
    }

    private var title: String {
        DayKey.date(agenda.key).map { Fmt.longDay($0) } ?? ""
    }
    private var subtitle: String {
        var parts = [agenda.hours.map { "\(TimeSpan.text($0.start))–\(TimeSpan.text($0.end))" } ?? "выходной"]
        if agenda.hasOwnHours { parts.append("своё время") }
        if agenda.load > 0 { parts.append("сессий на \(Fmt.duration(agenda.load))") }
        return Fmt.capitalized(parts.joined(separator: " · "))
    }

    @ViewBuilder private func row(_ item: Rules.AgendaItem) -> some View {
        switch item {
        case .session(let s):
            let name = cabinet.snapshot.client(s.clientId)?.name ?? "Клиент"
            NavigationLink(value: CoachRoute.session(s.id)) {
                line(Fmt.time(s.date), Fmt.time(s.end)) {
                    VStack(alignment: .leading, spacing: 3) {
                        Text(name).fontWeight(.semibold).lineLimit(1)
                        HStack(spacing: 6) {
                            Text(s.place).font(.subheadline).foregroundStyle(p.secondary)
                            ForEach(SessionTag.list(for: s, cabinet)) { Tag($0.id, color: $0.color(p)) }
                        }
                    }
                    Spacer(minLength: 0)
                    Image(systemName: "chevron.right").font(.footnote.weight(.semibold)).foregroundStyle(p.tertiary)
                }
            }
            .buttonStyle(.plain)
        case .free(let a, let b, _):
            Button { sheet = .book(agenda.key, a) } label: {
                line(TimeSpan.text(a), TimeSpan.text(b)) {
                    Text("Свободно").foregroundStyle(p.accent)
                    Spacer(minLength: 0)
                    Image(systemName: "plus").foregroundStyle(p.accent)
                }
            }
            .buttonStyle(.plain)
            .accessibilityHint("Записать клиента")
        case .busy(let b):
            line(b.from, b.to) {
                Text("Занято").foregroundStyle(p.secondary)
                Spacer(minLength: 0)
                Menu {
                    Button("Удалить занятое время", systemImage: "trash", role: .destructive) {
                        cabinet.perform(ScheduleEdit.removeBusy(b, on: agenda.key, cabinet.rules), notice: "Занятое время удалено")
                    }
                } label: { Image(systemName: "ellipsis").frame(width: 36, height: 36) }
                .accessibilityLabel("Ещё")
            }
        case .lunch(let b):
            line(b.from, b.to) { Text("Перерыв").foregroundStyle(p.secondary) }
        }
    }

    private func line<C: View>(_ from: String, _ to: String, @ViewBuilder _ content: () -> C) -> some View {
        HStack(spacing: 14) {
            VStack(alignment: .leading, spacing: 2) {
                Text(from).font(.subheadline.weight(.medium).monospacedDigit())
                Text(to).font(.caption.monospacedDigit()).foregroundStyle(p.tertiary)
            }
            .frame(width: 56, alignment: .leading)
            HStack(spacing: 8) { content() }.frame(maxWidth: .infinity, alignment: .leading)
        }
        .frame(minHeight: 44)
        .padding(.vertical, 8)
        .contentShape(Rectangle())
    }

    @ViewBuilder private var menu: some View {
        if !agenda.isPast {
            let rules = cabinet.rules
            let rule = rules.rule(for: agenda.key)
            Menu {
                Button(agenda.isOff ? "Сделать рабочим днём" : "Другое время на этот день", systemImage: "clock") { sheet = .hours(agenda.key) }
                if !agenda.isOff {
                    Button("Добавить занятое время", systemImage: "minus.circle") { sheet = .busy(agenda.key, firstFree ?? agenda.hours?.start ?? 600) }
                    Button("Сделать выходным", systemImage: "cup.and.saucer") {
                        cabinet.perform(ScheduleEdit.dayOff(agenda.key, rules), notice: "Выходной: \(dayLabel)")
                    }
                }
                if rules.day(agenda.key)?.isException == true {
                    Button(rule.map { "Вернуть как в шаблоне (\($0.from)–\($0.to))" } ?? "Убрать исключение", systemImage: "arrow.uturn.backward") {
                        cabinet.perform(ScheduleEdit.resetDay(agenda.key, rules), notice: rule == nil ? "Исключение убрано" : "Как в шаблоне недели")
                    }
                }
            } label: {
                Image(systemName: "ellipsis").frame(width: 40, height: 40).foregroundStyle(p.accent)
            }
            .accessibilityLabel("Настроить день")
        }
    }

    private var dayLabel: String { DayKey.date(agenda.key).map(Fmt.date) ?? "" }
}

/// «Другое время на этот день».
private struct DayHoursSheet: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.dismiss) private var dismiss
    let key: String
    @State private var from = 600
    @State private var to = 1200
    @State private var loaded = false
    @State private var error: String?

    var body: some View {
        let rule = cabinet.rules.rule(for: key)
        FormSheet("Время на этот день", button: "Сохранить", error: error, action: save) {
            SectionHeader(DayKey.date(key).map(Fmt.longDay) ?? "")
            Card(padding: 14) {
                VStack(spacing: 0) {
                    TimeField("С", $from)
                    RowDivider()
                    TimeField("До", $to)
                }
            }
            Hint("Меняет время только на эту дату, шаблон недели остаётся прежним." + (rule.map { " По шаблону: \($0.from)–\($0.to)." } ?? ""))
        }
        .presentationDetents([.medium])
        .onAppear {
            guard !loaded else { return }
            loaded = true
            if let w = cabinet.rules.workDay(key) { (from, to) = (w.start, w.end) } else if let rule { (from, to) = (rule.start, rule.finish) }
        }
    }

    private func save() {
        do {
            cabinet.perform(try ScheduleEdit.setHours(key, from, to, cabinet.rules), notice: "Время \(TimeSpan.text(from))–\(TimeSpan.text(to))")
            dismiss()
        } catch { self.error = error.localizedDescription }
    }
}

/// «Занятое время».
private struct BusySheet: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.dismiss) private var dismiss
    let key: String
    @State private var from: Int
    @State private var to: Int
    @State private var error: String?

    init(key: String, minute: Int) {
        self.key = key
        _from = State(initialValue: minute)
        _to = State(initialValue: minute + 60)
    }

    var body: some View {
        FormSheet("Занятое время", button: "Добавить", error: error, action: {
            do {
                cabinet.perform(try ScheduleEdit.addBusy(key, from, to, cabinet.rules), notice: "Занятое время добавлено")
                dismiss()
            } catch { self.error = error.localizedDescription }
        }) {
            SectionHeader(DayKey.date(key).map(Fmt.longDay) ?? "")
            Card(padding: 14) {
                VStack(spacing: 0) {
                    TimeField("С", $from)
                    RowDivider()
                    TimeField("До", $to)
                }
            }
            Hint("В это время записаться к вам будет нельзя.")
        }
        .presentationDetents([.medium])
    }
}
