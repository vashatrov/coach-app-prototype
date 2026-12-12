import SwiftUI
import Core
import DesignSystem
import SharedViews

/// «Режим работы»: длительность, буфер и лимит, шаблон недели, исключения на период.
struct WorkHoursView: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p

    private struct Limits: Equatable {
        var duration = 60, buffer = 0, maxMinutes = 0
        init() {}
        init(_ p: CoachProfile) { (duration, buffer, maxMinutes) = (p.duration, p.buffer, p.maxMinutes) }
    }
    private enum Sheet: Identifiable, Hashable {
        case rule(WeekRule?)
        case period(Rules.Period?)
        var id: Self { self }
    }
    @State private var limits = Limits()
    @State private var loaded = false
    @State private var sheet: Sheet?

    var body: some View {
        let profile = cabinet.snapshot.profile, periods = cabinet.rules.periods()
        SettingsScreen(title: "Режим работы") {
            Card(padding: 14) {
                VStack(spacing: 0) {
                    stepper("Сессия", Fmt.duration(limits.duration), $limits.duration, 30...240, 15)
                    RowDivider()
                    stepper("Буфер между", limits.buffer == 0 ? "нет" : Fmt.duration(limits.buffer), $limits.buffer, 0...60, 15)
                    RowDivider()
                    stepper("Лимит в день", limits.maxMinutes == 0 ? "нет" : Fmt.duration(limits.maxMinutes), $limits.maxMinutes, 0...720, 30)
                }
            }
            Hint("Когда лимит набран, клиенты не могут записаться на этот день. Вы можете.")

            SectionHeader("Шаблон недели")
            if profile.week.isEmpty {
                Card {
                    VStack(spacing: 8) {
                        Text("Рабочих дней пока нет, клиенты не могут записаться").font(.subheadline).foregroundStyle(p.secondary)
                            .frame(maxWidth: .infinity, alignment: .leading)
                        HStack(spacing: 8) {
                            Button("Будни 10–20") { preset(Array(0...4)) }.buttonStyle(.mini)
                            Button("Каждый день 10–20") { preset(Array(0...6)) }.buttonStyle(.mini)
                        }
                    }
                }
            } else {
                RowsCard(profile.week) { r in
                    Button { sheet = .rule(r) } label: { ValueRow(r.title, subtitle: r.subtitle, showsChevron: true) }.buttonStyle(.plain)
                }
            }
            Button { sheet = .rule(nil) } label: { Label("Добавить дни", systemImage: "plus") }.buttonStyle(.secondary)

            SectionHeader("Исключения")
            if periods.isEmpty {
                Card { Text("Отпуск или другое время на несколько дней").font(.subheadline).foregroundStyle(p.secondary) }
            } else {
                RowsCard(periods) { x in
                    HStack(spacing: 8) {
                        ValueRow(x.title, value: x.value)
                        Menu {
                            Button("Изменить период", systemImage: "pencil") { sheet = .period(x) }
                            Button("Убрать исключение", systemImage: "trash", role: .destructive) {
                                cabinet.perform(ScheduleEdit.removePeriod(x, cabinet.rules), notice: "Исключение убрано")
                            }
                        } label: { Image(systemName: "ellipsis").frame(width: 32, height: 36) }
                        .accessibilityLabel("Ещё, \(x.title)")
                    }
                }
            }
            Button { sheet = .period(nil) } label: { Label("Добавить исключение", systemImage: "plus") }.buttonStyle(.secondary)
        }
        .disabled(!cabinet.snapshot.isLoaded)
        .sheet(item: $sheet) { s in
            switch s {
            case .rule(let r): RuleSheet(rule: r)
            case .period(let x): PeriodSheet(period: x)
            }
        }
        .onAppear {
            if !loaded { limits = Limits(profile) }
            loaded = true
        }
        .onDisappear(perform: save)
        // Степпер жмут много раз подряд: записываем, когда остановились.
        .task(id: limits) {
            try? await Task.sleep(for: .seconds(0.8))
            if !Task.isCancelled { save() }
        }
    }

    private func save() {
        var profile = cabinet.snapshot.profile
        guard loaded, cabinet.snapshot.isLoaded, limits != Limits(profile) else { return }
        (profile.duration, profile.buffer, profile.maxMinutes) = (limits.duration, limits.buffer, limits.maxMinutes)
        cabinet.perform(profile.change)
    }

    private func preset(_ days: [Int]) {
        if let change = try? ScheduleEdit.save(WeekRule(days: days, from: "10:00", to: "20:00"), in: cabinet.snapshot.profile) {
            cabinet.perform(change, notice: days.count == 5 ? "Шаблон: будни 10–20" : "Шаблон: каждый день 10–20")
        }
    }

    private func stepper(_ title: String, _ value: String, _ binding: Binding<Int>, _ range: ClosedRange<Int>, _ step: Int) -> some View {
        Stepper(value: binding, in: range, step: step) {
            HStack {
                Text(title)
                Spacer(minLength: 8)
                Text(value).foregroundStyle(p.secondary).monospacedDigit()
            }
        }
        .frame(minHeight: 50)
    }
}

/// Дни и время в шаблоне недели.
private struct RuleSheet: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    @Environment(\.dismiss) private var dismiss
    let rule: WeekRule?
    @State private var days: [Int]
    @State private var from: Int
    @State private var to: Int
    @State private var hasLunch: Bool
    @State private var lunchFrom: Int
    @State private var lunchTo: Int
    @State private var error: String?

    init(rule: WeekRule?) {
        self.rule = rule
        _days = State(initialValue: rule?.days ?? [])
        _from = State(initialValue: rule?.start ?? 600)
        _to = State(initialValue: rule?.finish ?? 1200)
        _hasLunch = State(initialValue: rule?.lunch != nil)
        _lunchFrom = State(initialValue: rule?.lunch?.start ?? 840)
        _lunchTo = State(initialValue: rule?.lunch?.finish ?? 900)
    }

    var body: some View {
        FormSheet(rule == nil ? "Добавить дни" : "Дни и время", button: "Сохранить", error: error, action: save) {
            HStack(spacing: 6) {
                ForEach(0..<7, id: \.self) { i in
                    Button(Weekday.names[i]) {
                        if days.contains(i) { days.removeAll { $0 == i } } else { days.append(i) }
                    }
                    .buttonStyle(ChipStyle(selected: days.contains(i)))
                    .accessibilityAddTraits(days.contains(i) ? .isSelected : [])
                }
            }
            Card(padding: 14) {
                VStack(spacing: 0) {
                    TimeField("С", $from)
                    RowDivider()
                    TimeField("До", $to)
                    RowDivider()
                    Toggle("Перерыв", isOn: $hasLunch.animation()).tint(p.accent).frame(minHeight: 46)
                    if hasLunch {
                        TimeField("Перерыв с", $lunchFrom)
                        RowDivider()
                        TimeField("Перерыв до", $lunchTo)
                    }
                }
            }
            Hint("Если у дней разное время, добавьте несколько строк: «Пн, Ср, Пт 10–20» и «Сб 11–15».")
            if let rule {
                Button("Убрать эти дни из шаблона") {
                    cabinet.perform(ScheduleEdit.remove(rule, from: cabinet.snapshot.profile), notice: "Дни убраны из шаблона")
                    dismiss()
                }
                .font(.body.weight(.medium)).foregroundStyle(p.danger).frame(minHeight: 44)
            }
        }
    }

    private func save() {
        var r = rule ?? WeekRule(days: [], from: "", to: "")
        r.days = days
        r.from = TimeSpan.text(from)
        r.to = TimeSpan.text(to)
        r.lunch = hasLunch ? TimeSpan(start: lunchFrom, finish: lunchTo) : nil
        do {
            cabinet.perform(try ScheduleEdit.save(r, in: cabinet.snapshot.profile), notice: "Шаблон недели сохранён")
            dismiss()
        } catch { self.error = error.localizedDescription }
    }
}

/// Отпуск или своё время на период.
private struct PeriodSheet: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    @Environment(\.dismiss) private var dismiss
    let period: Rules.Period?
    @State private var from: String
    @State private var to: String
    @State private var off: Bool
    @State private var start: Int
    @State private var finish: Int
    @State private var error: String?

    init(period: Rules.Period?) {
        self.period = period
        let tomorrow = DayKey.adding(1, to: DayKey.of(Date()))
        _from = State(initialValue: period?.from ?? tomorrow)
        _to = State(initialValue: period?.to ?? tomorrow)
        _off = State(initialValue: period.map { $0.hours == nil } ?? true)
        _start = State(initialValue: period?.hours?.start ?? 600)
        _finish = State(initialValue: period?.hours?.finish ?? 1200)
    }

    var body: some View {
        let today = Calendar.current.startOfDay(for: Date())
        FormSheet(period == nil ? "Исключение" : "Изменить период", button: "Сохранить", error: error, action: save) {
            Card(padding: 14) {
                VStack(spacing: 0) {
                    DayField("С", $from, from: today)
                    RowDivider()
                    DayField("По", $to, from: today)
                    RowDivider()
                    Toggle("Выходной", isOn: $off.animation()).tint(p.accent).frame(minHeight: 46)
                    if !off {
                        RowDivider()
                        TimeField("Работаю с", $start)
                        RowDivider()
                        TimeField("До", $finish)
                    }
                }
            }
            Hint("Для одного дня поставьте одинаковые даты. Шаблон недели не изменится.")
        }
        .onChange(of: from) { if to < from { to = from } }
    }

    private func save() {
        cabinet.now = Date()
        let rules = cabinet.rules
        let hours = off ? nil : TimeSpan(start: start, finish: finish)
        do {
            let changes = try ScheduleEdit.savePeriod(from, to, hours: hours, replacing: period, rules)
            let sessions = DayKey.range(from, to).reduce(0) { $0 + rules.activeSessions(on: $1).count }
            cabinet.perform(changes, notice: (hours.map { "Время \($0.text): " } ?? "Выходной: ") + DayKey.period(from, to).lowercased()
                            + (sessions > 0 ? ". Записи в эти дни остались: \(sessions)" : ""))
            dismiss()
        } catch { self.error = error.localizedDescription }
    }
}
