import SwiftUI
import Core
import DesignSystem
import SharedViews

/// Запись клиента коучем. Из календаря приходит день и время, из карточки клиента сам клиент.
struct BookingSheet: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    @Environment(\.dismiss) private var dismiss
    let fixedClient: String?
    private let minute: Int?

    @State private var clientId: String
    @State private var key: String
    @State private var start: Int?
    @State private var duration = 60
    @State private var online = true
    @State private var agreed = true
    @State private var preparation = ""
    @State private var ownTime = false
    @State private var loaded = false
    @State private var warnedAbout: String?
    @State private var error: String?

    init(clientId: String? = nil, key: String? = nil, minute: Int? = nil) {
        fixedClient = clientId
        self.minute = minute
        _clientId = State(initialValue: clientId ?? "")
        _key = State(initialValue: key ?? DayKey.of(Date()))
        _start = State(initialValue: minute)
    }

    private var date: Date? { start.flatMap { Rules.Slot(key: key, minute: $0).date() } }
    private var isPast: Bool { date.map { draft($0).isPast(Date()) } ?? false }

    var body: some View {
        let rules = cabinet.rules
        let starts = rules.freeStarts(on: key, duration: duration, ignoringLimit: true)
        FormSheet("Новая сессия", button: agreed || isPast ? "Записать" : "Предложить время", error: error,
                  enabled: start != nil && !clientId.isEmpty, action: save) {
            Card(padding: 14) {
                VStack(spacing: 0) {
                    if let fixedClient {
                        FieldRow("Клиент") { Text(cabinet.snapshot.client(fixedClient)?.name ?? "").foregroundStyle(p.secondary) }
                    } else {
                        FieldRow("Клиент") {
                            Picker("Клиент", selection: $clientId) {
                                if clientId.isEmpty { Text("Выберите").tag("") }
                                ForEach(cabinet.snapshot.activeClients) { Text($0.name).tag($0.id) }
                            }
                            .labelsHidden()
                            .tint(p.accent)
                        }
                    }
                    RowDivider()
                    DayField("Дата", $key)
                    RowDivider()
                    DurationField($duration)
                }
            }
            PlacePicker($online)

            SectionHeader("Начало") {
                Button(ownTime ? "Свободные окна" : "Другое время") {
                    ownTime.toggle()
                    if ownTime { start = start ?? 600 } else { start = starts.contains(start ?? -1) ? start : nil }
                }
            }
            if ownTime {
                Card(padding: 14) { TimeField("Начало", Binding(get: { start ?? 600 }, set: { start = $0 })) }
                Hint("Время можно поставить и вне рабочих часов. Сессия в прошлом сохранится как проведённая, клиенту ничего не придёт.")
            } else if starts.isEmpty {
                Card { Text("Свободных окон в этот день нет").foregroundStyle(p.secondary) }
            } else {
                TimeGrid(starts, selected: $start)
            }
            if !isPast {
                if rules.isFull(key, duration: duration) {
                    Hint("С этой сессией будет больше дневного лимита (\(Fmt.duration(rules.space.profile.maxMinutes))).", color: p.warning)
                }
                Card(padding: 14) {
                    Toggle(isOn: $agreed) {
                        VStack(alignment: .leading, spacing: 2) {
                            Text("Уже договорились")
                            Text(agreed ? "Сессия сразу подтверждена" : "Клиент сам подтвердит или отклонит время")
                                .font(.subheadline).foregroundStyle(p.secondary)
                        }
                    }
                    .tint(p.accent)
                }
                TextBox("Что подготовить к сессии, необязательно", $preparation)
            }
        }
        .onAppear {
            guard !loaded else { return }
            loaded = true
            duration = cabinet.snapshot.profile.duration
            // Из карточки клиента: сразу ближайший день со свободным временем.
            if minute == nil && fixedClient != nil,
               let day = cabinet.rules.bookingCalendar(duration: duration).first(where: { !$0.starts.isEmpty }) { key = day.key }
            if minute == nil && fixedClient == nil { (ownTime, start) = (true, cabinet.rules.workDay(key)?.start ?? 600) }
        }
        .onChange(of: key) { refit() }
        .onChange(of: duration) { refit() }
    }

    /// Поменяли день или длительность: выбранное окно могло пропасть.
    private func refit() {
        error = nil
        if !ownTime, let start, !cabinet.rules.freeStarts(on: key, duration: duration, ignoringLimit: true).contains(start) { self.start = nil }
    }

    private func draft(_ date: Date) -> Action.SessionDraft {
        .init(date: date, duration: duration, online: online, agreed: agreed, preparation: isPastDraft(date) ? "" : preparation)
    }
    private func isPastDraft(_ date: Date) -> Bool { date.addingTimeInterval(TimeInterval(duration * 60)) <= Date() }

    private func save() {
        guard let date else { return }
        cabinet.now = Date()
        let draft = draft(date), past = draft.isPast(cabinet.now)
        if !past, let clash = cabinet.rules.overlap(date, duration: duration), warnedAbout != clash.id {
            warnedAbout = clash.id
            error = "Пересекается: \(cabinet.snapshot.client(clash.clientId)?.firstName ?? "сессия"), \(Fmt.time(clash.date)). Нажмите ещё раз, чтобы всё равно записать"
            return
        }
        do {
            let change = try Action.book(draft, clientId: clientId, now: cabinet.now)
            cabinet.perform(change, notice: past ? "Сессия добавлена в историю" : agreed ? "Клиент записан" : "Предложение отправлено клиенту")
            dismiss()
        } catch { self.error = error.localizedDescription }
    }
}

/// Перенос будущей сессии или исправление времени прошедшей.
struct SessionTimeSheet: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    @Environment(\.dismiss) private var dismiss
    let session: Session
    let fixing: Bool

    @State private var key: String
    @State private var start: Int
    @State private var duration: Int
    @State private var online: Bool
    @State private var agreed = false
    @State private var warnedAbout: String?
    @State private var error: String?

    init(session: Session, fixing: Bool) {
        self.session = session
        self.fixing = fixing
        let c = Calendar.current.dateComponents([.hour, .minute], from: session.date)
        _key = State(initialValue: DayKey.of(session.date))
        _start = State(initialValue: (c.hour ?? 0) * 60 + (c.minute ?? 0))
        _duration = State(initialValue: session.duration)
        _online = State(initialValue: session.online)
    }

    var body: some View {
        let starts = cabinet.rules.freeStarts(on: key, duration: duration, skip: session.id, ignoringLimit: true)
        FormSheet(fixing ? "Дата и время" : "Перенести сессию",
                  button: fixing ? "Сохранить" : agreed ? "Перенести" : "Предложить перенос", error: error,
                  enabled: changed, action: save) {
            Hint("Сейчас: \(Fmt.dated(session))")
            Card(padding: 14) {
                VStack(spacing: 0) {
                    if fixing { DayField("Дата", $key, to: Date()) } else { DayField("Дата", $key, from: Calendar.current.startOfDay(for: Date())) }
                    RowDivider()
                    TimeField("Начало", $start)
                    RowDivider()
                    DurationField($duration, from: 15)
                }
            }
            if fixing {
                Hint("Сессия должна остаться в прошлом. Задания и заметки останутся у неё, клиент увидит, что время исправлено.")
            } else {
                if !starts.isEmpty {
                    SectionHeader("Свободные окна")
                    TimeGrid(starts, selected: Binding(get: { start }, set: { start = $0 ?? start }))
                }
                PlacePicker($online)
                Card(padding: 14) {
                    Toggle(isOn: $agreed) {
                        VStack(alignment: .leading, spacing: 2) {
                            Text("Уже договорились")
                            Text(agreed ? "Новое время сразу подтверждено" : "Клиент подтвердит новое время или откажется")
                                .font(.subheadline).foregroundStyle(p.secondary)
                        }
                    }
                    .tint(p.accent)
                }
                Hint("Прежнее время освободится сразу.")
            }
        }
    }

    private var changed: Bool {
        Rules.Slot(key: key, minute: start).date() != session.date || duration != session.duration || (!fixing && online != session.online)
    }

    private func save() {
        guard let date = Rules.Slot(key: key, minute: start).date() else { return }
        cabinet.now = Date()
        do {
            if fixing {
                let change = try Action.fixTime(session, date: date, duration: duration, now: cabinet.now)
                if let change { cabinet.perform(change, notice: "Время сессии исправлено", undo: session.change) }
            } else {
                if let clash = cabinet.rules.overlap(date, duration: duration, skip: session.id), warnedAbout != clash.id {
                    warnedAbout = clash.id
                    error = "Пересекается: \(cabinet.snapshot.client(clash.clientId)?.firstName ?? "сессия"), \(Fmt.time(clash.date)). Нажмите ещё раз, чтобы всё равно перенести"
                    return
                }
                let change = try Action.reschedule(session, .init(date: date, duration: duration, online: online, agreed: agreed), now: cabinet.now)
                cabinet.perform(change, notice: agreed ? "Сессия перенесена" : "Новое время отправлено клиенту")
            }
            dismiss()
        } catch { self.error = error.localizedDescription }
    }
}
