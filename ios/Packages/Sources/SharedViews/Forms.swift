import SwiftUI
import Core
import DesignSystem

/// Лист с формой: заголовок, «Отмена», одна главная кнопка внизу и место для ошибки над ней.
public struct FormSheet<Content: View>: View {
    @Environment(\.palette) private var p
    @Environment(\.dismiss) private var dismiss
    let title: String
    let button: String
    let error: String?
    let enabled: Bool
    let cancel: String
    let onCancel: () -> Void
    let action: () -> Void
    let content: Content

    public init(_ title: String, button: String, error: String? = nil, enabled: Bool = true,
                cancel: String = "Отмена", onCancel: @escaping () -> Void = {}, action: @escaping () -> Void, @ViewBuilder content: () -> Content) {
        self.title = title
        self.button = button
        self.error = error
        self.enabled = enabled
        self.cancel = cancel
        self.onCancel = onCancel
        self.action = action
        self.content = content()
    }

    public var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 14) { content }
                    .padding(.horizontal, 20)
                    .padding(.vertical, 12)
            }
            .scrollDismissesKeyboard(.interactively)
            .safeAreaInset(edge: .bottom) {
                VStack(spacing: 10) {
                    if let error {
                        Text(error).font(.subheadline).foregroundStyle(p.danger).frame(maxWidth: .infinity, alignment: .leading)
                    }
                    Button(button, action: action).buttonStyle(.primary).disabled(!enabled)
                }
                .padding(.horizontal, 20)
                .padding(.vertical, 12)
                .background(p.background)
            }
            .screenBackground()
            .navigationTitle(title)
            .inlineNavigationTitle()
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button(cancel) {
                        onCancel()
                        dismiss()
                    }
                }
            }
        }
        .presentationDragIndicator(.visible)
    }
}

/// Строка формы: подпись слева, выбор справа.
public struct FieldRow<Content: View>: View {
    let title: String
    let content: Content
    public init(_ title: String, @ViewBuilder content: () -> Content) {
        self.title = title
        self.content = content()
    }
    public var body: some View {
        HStack(spacing: 12) {
            Text(title)
            Spacer(minLength: 8)
            content
        }
        .frame(minHeight: 46)
    }
}

private let russian = Locale(identifier: "ru_RU")

/// Выбор дня. Значение хранится как `yyyy-MM-dd`.
public struct DayField: View {
    let title: String
    @Binding var key: String
    let range: ClosedRange<Date>
    public init(_ title: String, _ key: Binding<String>, from: Date = .distantPast, to: Date = .distantFuture) {
        self.title = title
        _key = key
        range = min(from, to)...to
    }
    public var body: some View {
        FieldRow(title) {
            DatePicker(title, selection: Binding(get: { DayKey.date(key) ?? Date() }, set: { key = DayKey.of($0) }),
                       in: range, displayedComponents: .date)
                .labelsHidden()
                .environment(\.locale, russian)
        }
    }
}

/// Выбор времени. Значение: минуты от полуночи.
public struct TimeField: View {
    let title: String
    @Binding var minutes: Int
    public init(_ title: String, _ minutes: Binding<Int>) {
        self.title = title
        _minutes = minutes
    }
    public var body: some View {
        FieldRow(title) {
            DatePicker(title, selection: Binding(
                get: { Calendar.current.date(bySettingHour: minutes / 60, minute: minutes % 60, second: 0, of: Date()) ?? Date() },
                set: {
                    let c = Calendar.current.dateComponents([.hour, .minute], from: $0)
                    minutes = (c.hour ?? 0) * 60 + (c.minute ?? 0)
                }), displayedComponents: .hourAndMinute)
                .labelsHidden()
                .environment(\.locale, russian)
        }
    }
}

/// Длительность из списка.
public struct DurationField: View {
    @Environment(\.palette) private var p
    @Binding var duration: Int
    let range: StrideThrough<Int>
    public init(_ duration: Binding<Int>, from: Int = 30) {
        _duration = duration
        range = stride(from: from, through: 240, by: 15)
    }
    public var body: some View {
        FieldRow("Длительность") {
            Picker("Длительность", selection: $duration) {
                ForEach(Set(Array(range) + [duration]).sorted(), id: \.self) { Text(Fmt.duration($0)).tag($0) }
            }
            .labelsHidden()
            .tint(p.accent)
        }
    }
}

/// «Цена, ₽»: целые рубли.
public struct MoneyField: View {
    @Binding var text: String
    let example: String
    public init(_ text: Binding<String>, example: String) {
        _text = text
        self.example = example
    }
    public var body: some View {
        FieldRow("Цена, ₽") {
            TextField(example, text: $text)
                .numberKeyboard()
                .multilineTextAlignment(.trailing)
                .frame(maxWidth: 160)
                .accessibilityLabel("Цена в рублях")
                .onChange(of: text) {
                    let digits = String(text.filter { $0.isASCII && $0.isNumber }.prefix(8))
                    if digits != text { text = digits }
                }
        }
    }
    public static func value(_ text: String) -> Double { Double(text) ?? 0 }
}

/// «Онлайн / Очно».
public struct PlacePicker: View {
    @Binding var online: Bool
    public init(_ online: Binding<Bool>) { _online = online }
    public var body: some View {
        Picker("Формат", selection: $online) {
            Text("Онлайн").tag(true)
            Text("Очно").tag(false)
        }
        .pickerStyle(.segmented)
    }
}

/// Многострочное поле для листа с ограничением длины.
public struct TextBox: View {
    let placeholder: String
    @Binding var text: String
    let limit: Int
    let lines: Int
    public init(_ placeholder: String, _ text: Binding<String>, limit: Int = Rules.textLimit, lines: Int = 3) {
        self.placeholder = placeholder
        _text = text
        self.limit = limit
        self.lines = lines
    }
    public var body: some View {
        TextField(placeholder, text: $text, axis: .vertical)
            .lineLimit(lines...max(lines, 10))
            .padding(.vertical, 12)
            .fieldStyle()
            .onChange(of: text) { if text.count > limit { text = String(text.prefix(limit)) } }
    }
}

/// Текст, который сохраняется сам: через секунду после паузы, по «Готово» и при уходе с экрана.
public struct AutoSaveField: View {
    @Environment(\.scenePhase) private var phase
    let placeholder: String
    let saved: String
    let limit: Int
    let lines: Int
    let stripe: Bool
    let save: (String) -> Void
    @Binding var text: String
    @State private var loaded = false
    /// Что было на сервере до последней записи и что записывали: если связь пропала, написанное остаётся в поле.
    @State private var sent: (before: String, text: String)?
    @FocusState private var editing: Bool
    @Environment(Cabinet.self) private var cabinet

    public init(_ placeholder: String, text: Binding<String>, saved: String, limit: Int = Rules.noteLimit, lines: Int = 4,
                stripe: Bool = true, save: @escaping (String) -> Void) {
        self.placeholder = placeholder
        _text = text
        self.saved = saved
        self.limit = limit
        self.lines = lines
        self.stripe = stripe
        self.save = save
    }

    public var body: some View {
        TextField(placeholder, text: $text, axis: .vertical)
            // Растёт вместе с текстом до 10 строк, дальше прокручивается внутри.
            .lineLimit(lines...max(lines, 10))
            .focused($editing)
            .padding(.vertical, 12)
            .fieldStyle()
            .authorStripe(stripe)
            .toolbar {
                if editing {
                    ToolbarItemGroup(placement: .keyboard) {
                        Spacer()
                        Button("Готово") { editing = false }.font(.body.weight(.semibold))
                    }
                }
            }
            .onAppear {
                if !loaded { text = saved }
                loaded = true
            }
            .onChange(of: saved) {
                if let sent, saved == sent.before, text == sent.text { return }
                if !editing { text = saved }
            }
            .onChange(of: cabinet.sync) {
                // Связь вернулась: дописываем то, что не дошло.
                guard cabinet.sync == .ok, sent != nil else { return }
                if text == saved { sent = nil } else { flush() }
            }
            .onChange(of: text) {
                // Длинный текст из веб-версии не обрезаем, только не даём ему расти.
                let most = max(limit, saved.count)
                if text.count > most { text = String(text.prefix(most)) }
            }
            .onChange(of: editing) { if !editing { flush() } }
            .onChange(of: phase) { if phase != .active { flush() } }
            .onDisappear(perform: flush)
            .task(id: text) {
                try? await Task.sleep(for: .seconds(1))
                if !Task.isCancelled { flush() }
            }
    }

    private func flush() {
        guard loaded, text != saved else { return }
        sent = (saved, text)
        save(text)
    }
}

/// Мелкое пояснение под полем.
public struct Hint: View {
    @Environment(\.palette) private var p
    let text: String
    let color: Color?
    public init(_ text: String, color: Color? = nil) {
        self.text = text
        self.color = color
    }
    public var body: some View {
        Text(text)
            .font(.footnote)
            .foregroundStyle(color ?? p.secondary)
            .fixedSize(horizontal: false, vertical: true)
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(.horizontal, 4)
    }
}

/// Кнопка-ярлык времени или дня: «10:30».
public struct ChipStyle: ButtonStyle {
    @Environment(\.palette) private var p
    let selected: Bool
    public init(selected: Bool) { self.selected = selected }
    public func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.subheadline.weight(.medium))
            .foregroundStyle(selected ? p.onAccent : p.text)
            .frame(maxWidth: .infinity, minHeight: 42)
            .background(selected ? p.accent : p.card, in: RoundedRectangle(cornerRadius: 12, style: .continuous))
            .opacity(configuration.isPressed ? 0.7 : 1)
            .contentShape(Rectangle())
    }
}

/// Свободное время сеткой.
public struct TimeGrid: View {
    let starts: [Int]
    @Binding var selected: Int?
    public init(_ starts: [Int], selected: Binding<Int?>) {
        self.starts = starts
        _selected = selected
    }
    public var body: some View {
        LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 8), count: 4), spacing: 8) {
            ForEach(starts, id: \.self) { t in
                Button(TimeSpan.text(t)) { selected = t }
                    .buttonStyle(ChipStyle(selected: selected == t))
                    .accessibilityAddTraits(selected == t ? .isSelected : [])
            }
        }
    }
}
