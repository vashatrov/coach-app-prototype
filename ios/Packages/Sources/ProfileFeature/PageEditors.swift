import SwiftUI
import Core
import DesignSystem
import SharedViews

/// «Страница для клиентов»: имя, контакты, о себе, подход и формат.
struct CoachPageEditor: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.dismiss) private var dismiss
    @State private var draft = CoachProfile()
    @State private var loaded = false

    private var ready: CoachProfile {
        var d = draft
        d.coachName = draft.coachName.trimmingCharacters(in: .whitespacesAndNewlines)
        return d
    }

    var body: some View {
        SettingsScreen(title: "Моя страница") {
            SectionHeader("Имя")
            TextField("Ваше имя", text: $draft.coachName).fieldStyle()
            SectionHeader("Контакты")
            ContactFields(contact: $draft.contact, zone: $draft.timeZone)
            Hint("Клиенты видят это на вкладке «Коуч». Время сессий всегда показывается по часам телефона.")
            SectionHeader("О себе")
            TextBox("Опыт, образование, с чем приходят клиенты", $draft.about, limit: 2000, lines: 4)
            SectionHeader("Специализация и подход")
            TextBox("Например: карьерный коучинг, ICF, работаю через цели и маленькие шаги", $draft.approach, limit: 1000)
            SectionHeader("Формат")
            TextField("Онлайн в Zoom или очно", text: $draft.format).fieldStyle()
                .onChange(of: draft.format) { if draft.format.count > 200 { draft.format = String(draft.format.prefix(200)) } }
            NavigationLink("Как видят клиенты") { CoachPreview() }.buttonStyle(.secondary)
        }
        .toolbar {
            ToolbarItem(placement: .confirmationAction) {
                Button("Сохранить") {
                    // Расписание и цены могли поменять, пока экран открыт: берём свежий профиль и кладём только свои поля.
                    var p = cabinet.snapshot.profile
                    (p.coachName, p.contact, p.timeZone) = (ready.coachName, ready.contact, ready.timeZone)
                    (p.about, p.approach, p.format) = (ready.about, ready.approach, ready.format)
                    cabinet.perform(p.change, notice: "Сохранено")
                    dismiss()
                }
                .disabled(!cabinet.snapshot.isLoaded || ready.coachName.isEmpty || !changed)
            }
        }
        .onAppear {
            guard !loaded else { return }
            draft = cabinet.snapshot.profile
            loaded = true
        }
    }

    private var changed: Bool {
        let p = cabinet.snapshot.profile, d = ready
        return (d.coachName, d.contact, d.timeZone) != (p.coachName, p.contact, p.timeZone)
            || (d.about, d.approach, d.format) != (p.about, p.approach, p.format)
    }
}

/// Так страницу коуча видит клиент.
private struct CoachPreview: View {
    @Environment(Cabinet.self) private var cabinet
    var body: some View {
        SettingsScreen(title: "Как видят клиенты") {
            VStack(spacing: 10) {
                PersonAvatar(cabinet.coachName, photo: cabinet.snapshot.profile.photo, size: 84)
                Text(cabinet.coachName).font(.cardTitle)
            }
            CoachInfo()
        }
    }
}

/// Связь и часовой пояс: одинаковые поля у коуча и клиента.
struct ContactFields: View {
    @Environment(\.palette) private var p
    @Binding var contact: String
    @Binding var zone: String

    var body: some View {
        Card(padding: 14) {
            VStack(spacing: 0) {
                FieldRow("Связь") {
                    TextField("Телефон или @telegram", text: $contact)
                        .noAutocapitalization()
                        .autocorrectionDisabled()
                        .multilineTextAlignment(.trailing)
                        .onChange(of: contact) { if contact.count > 200 { contact = String(contact.prefix(200)) } }
                }
                RowDivider()
                FieldRow("Часовой пояс") {
                    Picker("Часовой пояс", selection: $zone) {
                        if zone.isEmpty { Text("Не указан").tag("") }
                        ForEach(Fmt.zoneChoices(zone), id: \.self) { Text(Fmt.zone($0)).tag($0) }
                    }
                    .labelsHidden()
                    .tint(p.accent)
                }
            }
        }
    }
}

/// Данные клиента о себе: имя, связь, часовой пояс.
struct ClientDataEditor: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.dismiss) private var dismiss
    @State private var name = ""
    @State private var contact = ""
    @State private var zone = ""
    @State private var loaded = false

    private var cleanName: String { String(name.trimmingCharacters(in: .whitespacesAndNewlines).prefix(100)) }

    var body: some View {
        SettingsScreen(title: "Мои данные") {
            SectionHeader("Имя и фамилия")
            TextField("Ваше имя", text: $name).fieldStyle()
            SectionHeader("Контакты")
            ContactFields(contact: $contact, zone: $zone)
            Hint("Коуч видит это в вашей карточке: как с вами связаться и который у вас час.")
        }
        .toolbar {
            ToolbarItem(placement: .confirmationAction) {
                Button("Сохранить") {
                    guard var me = cabinet.me else { return }
                    (me.name, me.contact, me.timeZone) = (cleanName, contact, zone)
                    cabinet.perform(me.change, notice: "Сохранено")
                    dismiss()
                }
                .disabled(cleanName.isEmpty || cabinet.me.map { ($0.name, $0.contact, $0.timeZone) == (cleanName, contact, zone) } ?? true)
            }
        }
        .onAppear {
            guard !loaded, let me = cabinet.me else { return }
            (name, contact, zone, loaded) = (me.name, me.contact, me.timeZone, true)
        }
    }
}

/// «Стоимость»: варианты, которые видит клиент.
struct PricesView: View {
    @Environment(Cabinet.self) private var cabinet
    @State private var editing: Tariff?
    @State private var adding = false

    var body: some View {
        let profile = cabinet.snapshot.profile
        SettingsScreen(title: "Стоимость") {
            if profile.tariffs.isEmpty {
                Card { EmptyState(icon: "rublesign.circle", title: "Цен пока нет", text: "Добавьте разовую сессию или пакет: клиент увидит их на вкладке «Коуч»") }
                if !profile.priceText.isEmpty {
                    Hint("Сейчас клиенты видят текст: «\(profile.priceText)». Добавьте варианты, и он заменится.")
                }
            } else {
                RowsCard(profile.tariffs) { t in
                    Button { editing = t } label: { ValueRow(t.title, subtitle: t.subtitle, value: Fmt.rub(t.price), showsChevron: true) }
                        .buttonStyle(.plain)
                        .swipeActions([SwipeAction("Удалить", icon: "trash", destructive: true) { cabinet.remove(t) }])
                }
            }
            Button("Добавить вариант") { adding = true }.buttonStyle(.primary)
            Hint("Цена и длительность задаются отдельно. Пакет: несколько сессий по одной цене. Если у вариантов разная длительность, клиент выберет её при записи.")
        }
        .disabled(!cabinet.snapshot.isLoaded)
        .sheet(isPresented: $adding) { TariffSheet(Tariff(duration: profile.duration), isNew: true) }
        .sheet(item: $editing) { TariffSheet($0, isNew: false) }
    }
}

private extension Cabinet {
    func save(_ t: Tariff) {
        var p = snapshot.profile
        let known = p.tariffs.firstIndex { $0.id == t.id }
        if let known { p.tariffs[known] = t } else { p.tariffs.append(t) }
        perform(p.change, notice: known == nil ? "Вариант добавлен" : "Вариант сохранён")
    }
    func remove(_ t: Tariff) {
        let old = snapshot.profile
        var p = old
        p.tariffs.removeAll { $0.id == t.id }
        perform(p.change, notice: "Вариант удалён", undo: old.change)
    }
}

private struct TariffSheet: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    @Environment(\.dismiss) private var dismiss
    let isNew: Bool
    @State private var tariff: Tariff
    @State private var price: String

    init(_ t: Tariff, isNew: Bool) {
        self.isNew = isNew
        _tariff = State(initialValue: t)
        _price = State(initialValue: t.price > 0 ? String(Int(t.price.rounded())) : "")
    }

    var body: some View {
        FormSheet(isNew ? "Новый вариант" : "Вариант стоимости", button: isNew ? "Добавить" : "Сохранить", enabled: MoneyField.value(price) > 0, action: {
            tariff.price = MoneyField.value(price)
            tariff.name = tariff.name.trimmingCharacters(in: .whitespacesAndNewlines)
            cabinet.save(tariff)
            dismiss()
        }) {
            Card(padding: 14) {
                VStack(spacing: 0) {
                    FieldRow("Сессий") {
                        Picker("Сессий", selection: $tariff.count) {
                            ForEach(Set(Array(Tariff.counts) + [tariff.count]).sorted(), id: \.self) { Text($0 == 1 ? "Одна" : "\($0)").tag($0) }
                        }
                        .labelsHidden().tint(p.accent)
                    }
                    RowDivider()
                    DurationField($tariff.duration, from: 15)
                    RowDivider()
                    MoneyField($price, example: "5000")
                }
            }
            TextField("Название, необязательно", text: $tariff.name).fieldStyle()
                .onChange(of: tariff.name) { if tariff.name.count > Tariff.nameLimit { tariff.name = String(tariff.name.prefix(Tariff.nameLimit)) } }
            if tariff.count > 1, MoneyField.value(price) > 0 {
                Hint("Выходит \(Fmt.rub(MoneyField.value(price) / Double(tariff.count))) за сессию")
            }
            Hint("Цена за весь вариант: за пакет из 5 сессий укажите цену всего пакета. Без названия будет «Одна сессия» или «Пакет из N сессий».")
            if !isNew {
                Button("Удалить вариант", role: .destructive) {
                    cabinet.remove(tariff)
                    dismiss()
                }
                .foregroundStyle(p.danger).frame(minHeight: 44)
            }
        }
    }
}

/// «Правила отмены»: текст, который клиент видит на вкладке «Коуч».
struct RulesView: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.dismiss) private var dismiss
    @State private var text = ""
    @State private var loaded = false
    private let example = "Перенести или отменить сессию можно бесплатно за 24 часа. Если позже, сессия считается проведённой."

    var body: some View {
        SettingsScreen(title: "Правила отмены") {
            TextBox("Например: бесплатно за 24 часа, позже сессия считается проведённой", $text, limit: 1000, lines: 5).padding(.top, 4)
            if text.isEmpty { Button("Вставить пример") { text = example }.buttonStyle(.secondary) }
            Hint("Клиент видит правила на вкладке «Коуч». Приложение само предупреждает, когда до сессии меньше 24 часов, и помечает такую отмену поздней.")
        }
        .toolbar {
            ToolbarItem(placement: .confirmationAction) {
                Button("Сохранить") {
                    var p = cabinet.snapshot.profile
                    p.rules = text.trimmingCharacters(in: .whitespacesAndNewlines)
                    cabinet.perform(p.change, notice: "Правила сохранены")
                    dismiss()
                }
                .disabled(!cabinet.snapshot.isLoaded || text.trimmingCharacters(in: .whitespacesAndNewlines) == cabinet.snapshot.profile.rules)
            }
        }
        .onAppear {
            if !loaded { text = cabinet.snapshot.profile.rules }
            loaded = true
        }
    }
}
