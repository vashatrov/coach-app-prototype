import SwiftUI
import Core
import DesignSystem
import SharedViews

/// Пять настроений дня. Повторное нажатие снимает отметку.
public struct MoodPicker: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    let day: String
    public init(day: String) { self.day = day }

    public var body: some View {
        let mood = cabinet.snapshot.diary.first { $0.day == day && $0.clientId == cabinet.me?.id }?.mood
        HStack(spacing: 4) {
            ForEach(Array(Rules.moods.enumerated()), id: \.offset) { i, face in
                let on = mood == i + 1
                Button { cabinet.setMood(i + 1, day: day) } label: {
                    Text(face).font(.system(size: 30))
                        .scaleEffect(on ? 1.12 : 1)
                        .opacity(mood == nil || on ? 1 : 0.4)
                        .frame(maxWidth: .infinity, minHeight: 52)
                        .background(on ? p.accentSoft : .clear, in: RoundedRectangle(cornerRadius: 14, style: .continuous))
                        .contentShape(Rectangle())
                }
                .buttonStyle(.plain)
                .accessibilityLabel(Rules.moodNames[i])
                .accessibilityAddTraits(on ? .isSelected : [])
            }
        }
        .animation(.spring(duration: 0.25), value: mood)
        .sensoryFeedback(.selection, trigger: mood)
    }
}

/// Настроение за две недели столбиками.
struct MoodChart: View {
    @Environment(\.palette) private var p
    let days: [Rules.MoodDay]

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("Настроение за 2 недели").font(.subheadline).foregroundStyle(p.secondary)
            HStack(alignment: .bottom, spacing: 5) {
                ForEach(days) { d in
                    VStack(spacing: 6) {
                        Capsule()
                            .fill(d.mood.map { p.accent.opacity(0.3 + 0.14 * Double($0)) } ?? p.fill)
                            .frame(height: d.mood.map { 10 + CGFloat($0) * 10 } ?? 4)
                        Text("\(d.number)").font(.system(size: 10)).monospacedDigit().foregroundStyle(p.tertiary).lineLimit(1).fixedSize()
                    }
                    .frame(maxWidth: .infinity)
                    .accessibilityElement()
                    .accessibilityLabel("\(d.number) число: " + (d.mood.map { Rules.moodNames[$0 - 1].lowercased() } ?? "нет отметки"))
                }
            }
            .frame(height: 80, alignment: .bottom)
        }
        .padding(.vertical, 6)
    }
}

private struct DiaryRow: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    let entry: DiaryEntry

    var body: some View {
        let text = entry.text.trimmingCharacters(in: .whitespacesAndNewlines)
        NavigationLink(value: NoteRoute.day(clientId: entry.clientId, entry.day)) {
            HStack(alignment: .top, spacing: 12) {
                Text(entry.mood.map { Rules.moods[$0 - 1] } ?? "·").font(.title2).frame(width: 32)
                VStack(alignment: .leading, spacing: 3) {
                    HStack(spacing: 6) {
                        Text(cabinet.rules.diaryDay(entry.day)).fontWeight(.medium)
                        NewTag(id: entry.id)
                    }
                    if !text.isEmpty || entry.mood != nil {
                        Text(text.isEmpty ? Rules.moodNames[(entry.mood ?? 1) - 1] : text)
                            .font(.subheadline).foregroundStyle(p.secondary).lineLimit(3).multilineTextAlignment(.leading)
                    }
                    if entry.shared && cabinet.account.role == .client {
                        Label("видит коуч", systemImage: "eye").font(.footnote).foregroundStyle(p.coach)
                    }
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                Image(systemName: "chevron.right").font(.footnote.weight(.semibold)).foregroundStyle(p.tertiary).padding(.top, 4)
            }
            .padding(.vertical, 10)
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
    }
}

/// Дневник самого клиента: сегодня, график и записи.
public struct DiaryView: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    public init() {}

    public var body: some View {
        if let me = cabinet.me {
            let rules = cabinet.rules, today = rules.today
            let list = rules.diary(of: me.id)
            let written = list.first { $0.day == today }.map { !$0.text.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty } ?? false
            SectionHeader("Сегодня, \(Fmt.dayMonth(cabinet.now))")
            Card(padding: 14) {
                VStack(spacing: 6) {
                    MoodPicker(day: today)
                    RowDivider()
                    DiaryTodayLink(clientId: me.id, day: today, title: written ? "Дописать запись" : "Записать мысли")
                }
            }
            Hint("Отметьте настроение и запишите, что произошло, что поняли, за что благодарны")
            if list.isEmpty {
                Card { EmptyState(icon: "book.closed", title: "Записей пока нет", text: "Их видите только вы, пока сами не покажете коучу") }
            } else {
                SectionHeader("Записи")
                Card(padding: 14) { MoodChart(days: rules.moodDays(of: me.id)) }
                RowsCard(list, inset: 44) { DiaryRow(entry: $0) }
                Hint("Записи видите только вы. Если хотите, откройте запись и покажите её коучу.")
            }
        }
    }
}

public struct DiaryTodayLink: View {
    @Environment(\.palette) private var p
    let clientId: String
    let day: String
    let title: String
    public init(clientId: String, day: String, title: String) {
        self.clientId = clientId
        self.day = day
        self.title = title
    }
    public var body: some View {
        NavigationLink(value: NoteRoute.day(clientId: clientId, day)) {
            HStack(spacing: 12) {
                Image(systemName: "square.and.pencil").frame(width: 24)
                Text(title)
                Spacer(minLength: 8)
                Image(systemName: "chevron.right").font(.footnote.weight(.semibold)).foregroundStyle(p.tertiary)
            }
            .foregroundStyle(p.accent)
            .frame(minHeight: 44)
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
    }
}

/// Дневник клиента глазами коуча: только записи, которыми клиент поделился.
struct ClientDiaryScreen: View {
    @Environment(Cabinet.self) private var cabinet
    let clientId: String

    var body: some View {
        let rules = cabinet.rules, list = rules.diary(of: clientId)
        Screen {
            if list.isEmpty {
                Card { EmptyState(icon: "book.closed", title: "Записей пока нет", text: "Здесь появятся записи, которыми клиент поделится с вами") }
            } else {
                SectionHeader(cabinet.snapshot.client(clientId)?.name ?? "Клиент")
                Card(padding: 14) { MoodChart(days: rules.moodDays(of: clientId)) }
                RowsCard(list, inset: 44) { DiaryRow(entry: $0) }
                Hint("Только записи, которыми клиент поделился. Остальные видит только он.")
            }
        }
        .navigationTitle("Дневник")
        .inlineNavigationTitle()
        .onDisappear { cabinet.markRead { $0.kind == .diary && $0.clientId == clientId } }
    }
}

/// Запись одного дня.
struct DiaryDayScreen: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    @Environment(\.dismiss) private var dismiss
    let clientId: String
    let day: String
    @State private var text = ""
    @State private var deleted = false

    var body: some View {
        let e = cabinet.snapshot.diary.first { $0.clientId == clientId && $0.day == day }
        Screen {
            if cabinet.account.role == .client { mine(e) } else if let e, e.shared { theirs(e) } else {
                Card { EmptyState(icon: "lock", title: "Запись недоступна", text: "Клиент больше не делится ей") }
            }
        }
        .scrollDismissesKeyboard(.interactively)
        .navigationTitle(cabinet.rules.diaryDay(day))
        .inlineNavigationTitle()
        .onAppear { cabinet.markRead { $0.targetId == "dy-\(clientId)-\(day)" } }
    }

    @ViewBuilder private func mine(_ e: DiaryEntry?) -> some View {
        let empty = (e?.isEmpty ?? true) && text.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty
        SectionHeader("Настроение")
        Card(padding: 14) { MoodPicker(day: day) }
        SectionHeader("Запись")
        AutoSaveField("Что сегодня произошло? Что получилось, что было трудно, что поняли?", text: $text, saved: e?.text ?? "",
                      limit: Rules.diaryLimit, lines: 5) { if !deleted { cabinet.setDiary($0, day: day) } }
        Hint("Сохраняется само")
        Card(padding: 14) {
            Toggle("Показать коучу", isOn: Binding(get: { e?.shared ?? false }, set: { on in
                if text != e?.text ?? "" { cabinet.setDiary(text, day: day) }
                cabinet.setDiaryShared(on, day: day)
            }))
            .tint(p.accent)
            .disabled(empty && e?.shared != true)
        }
        Hint("Коуч увидит эту запись в вашей карточке. Выключите, и она снова станет только вашей.")
        if e?.isEmpty == false {
            Button("Удалить запись", role: .destructive) {
                deleted = true
                cabinet.deleteDiary(day)
                dismiss()
            }
            .foregroundStyle(p.danger).frame(maxWidth: .infinity, minHeight: 44)
        }
    }

    @ViewBuilder private func theirs(_ e: DiaryEntry) -> some View {
        AuthorCard(.client) {
            VStack(alignment: .leading, spacing: 12) {
                if let m = e.mood {
                    HStack(spacing: 10) {
                        Text(Rules.moods[m - 1]).font(.title)
                        Text(Rules.moodNames[m - 1]).fontWeight(.medium)
                    }
                }
                if !e.text.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty { LongText(e.text) }
                if let at = e.at { Text("Изменено \(Fmt.stamp(at))").font(.footnote).foregroundStyle(p.secondary) }
            }
        }
        .padding(.top, 8)
    }
}
