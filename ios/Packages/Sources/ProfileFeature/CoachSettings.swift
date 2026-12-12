import SwiftUI
import Core
import DesignSystem
import SharedViews

/// Строки профиля коуча: страница для клиентов, стоимость, правила, анкета, тема, режим работы.
struct CoachSettingsRows: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    let theme: ThemeStore

    var body: some View {
        let profile = cabinet.snapshot.profile
        Card(padding: 14) {
            VStack(spacing: 0) {
                link("Страница для клиентов", "person.text.rectangle") { CoachPageEditor() }
                RowDivider(inset: 36)
                link("Стоимость", "rublesign.circle", profile.tariffs.isEmpty ? "" : "\(profile.tariffs.count)") { PricesView() }
                RowDivider(inset: 36)
                link("Правила отмены", "calendar.badge.exclamationmark") { RulesView() }
                RowDivider(inset: 36)
                link("Анкета", "square.and.pencil", profile.intakeOn ? "Включена" : "Выключена") { IntakeSettings() }
                RowDivider(inset: 36)
                link("Тема", "circle.lefthalf.filled", theme.choice.title) { ThemeScreen(theme: theme) }
                RowDivider(inset: 36)
                link("Режим работы", "clock") { WorkHoursStub() }
            }
        }
        Card(padding: 14) {
            link("Войти с другого устройства", "link") { CoachLinkView() }
        }
    }

    private func link<D: View>(_ title: String, _ icon: String, _ value: String = "", @ViewBuilder to: @escaping () -> D) -> some View {
        NavigationLink(destination: to) {
            HStack(spacing: 12) {
                Image(systemName: icon).foregroundStyle(p.accent).frame(width: 24)
                ValueRow(title, value: value, showsChevron: true)
            }
        }
        .buttonStyle(.plain)
    }
}

/// Экран настройки: прокрутка, фон, заголовок.
private struct SettingsScreen<Content: View>: View {
    let title: String
    @ViewBuilder let content: Content
    var body: some View {
        ScrollView {
            VStack(spacing: 14) { content }
                .padding(.horizontal, 20)
                .padding(.vertical, 12)
        }
        .scrollDismissesKeyboard(.interactively)
        .screenBackground()
        .navigationTitle(title)
        .inlineNavigationTitle()
    }
}

struct ThemeScreen: View {
    let theme: ThemeStore
    var body: some View { SettingsScreen(title: "Тема") { ThemePicker(theme: theme) } }
}

private struct CoachPageEditor: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.dismiss) private var dismiss
    @State private var name = ""
    @State private var about = ""
    @State private var loaded = false

    private var cleanName: String { name.trimmingCharacters(in: .whitespacesAndNewlines) }
    private var changed: Bool { cleanName != cabinet.snapshot.profile.coachName || about != cabinet.snapshot.profile.about }

    var body: some View {
        SettingsScreen(title: "Моя страница") {
            SectionHeader("Имя")
            TextField("Ваше имя", text: $name).fieldStyle()
            SectionHeader("О себе")
            TextField("Опыт, образование, с чем приходят клиенты", text: $about, axis: .vertical)
                .lineLimit(5...)
                .padding(.vertical, 12)
                .fieldStyle()
                .onChange(of: about) { if about.count > 2000 { about = String(about.prefix(2000)) } }
        }
        .toolbar {
            ToolbarItem(placement: .confirmationAction) {
                Button("Сохранить") {
                    var profile = cabinet.snapshot.profile
                    profile.coachName = cleanName
                    profile.about = about
                    cabinet.perform(profile.change, notice: "Сохранено")
                    dismiss()
                }
                .disabled(!cabinet.snapshot.isLoaded || cleanName.isEmpty || !changed)
            }
        }
        .onAppear {
            guard !loaded else { return }
            name = cabinet.snapshot.profile.coachName
            about = cabinet.snapshot.profile.about
            loaded = true
        }
    }
}

private struct PricesView: View {
    @Environment(Cabinet.self) private var cabinet
    var body: some View {
        let profile = cabinet.snapshot.profile
        SettingsScreen(title: "Стоимость") {
            if !profile.tariffs.isEmpty {
                TariffsCard(profile.tariffs)
            } else if !profile.priceText.isEmpty {
                Card { Text(profile.priceText) }
            } else {
                Card { EmptyState(icon: "rublesign.circle", title: "Цен пока нет", text: "Добавить их можно в веб-версии, здесь появится в iOS-3") }
            }
        }
    }
}

private struct RulesView: View {
    @Environment(Cabinet.self) private var cabinet
    var body: some View {
        let rules = cabinet.snapshot.profile.rules
        SettingsScreen(title: "Правила отмены") {
            Card {
                if rules.isEmpty {
                    EmptyState(icon: "calendar.badge.exclamationmark", title: "Правила не заданы", text: "Добавить их можно в веб-версии, здесь появится в iOS-3")
                } else {
                    Text(rules).lineSpacing(3)
                }
            }
        }
    }
}

private struct IntakeSettings: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p

    var body: some View {
        let profile = cabinet.snapshot.profile
        SettingsScreen(title: "Анкета") {
            Card(padding: 14) {
                Toggle("Выдавать новым клиентам", isOn: Binding(get: { profile.intakeOn }, set: { on in
                    var changed = cabinet.snapshot.profile
                    changed.intakeOn = on
                    cabinet.perform(changed.change)
                }))
                .tint(p.accent)
                .disabled(!cabinet.snapshot.isLoaded)
            }
            SectionHeader("Вопросы")
            if profile.questions.isEmpty {
                Card { Text("Вопросов нет").foregroundStyle(p.secondary) }
            } else {
                RowsCard(profile.questions) { q in
                    Text(q.text).frame(maxWidth: .infinity, alignment: .leading).padding(.vertical, 11)
                }
            }
        }
    }
}

private struct WorkHoursStub: View {
    var body: some View {
        SettingsScreen(title: "Режим работы") { ComingSoon("Дни, часы и перерывы", package: "iOS-3", icon: "clock") }
    }
}

private struct CoachLinkView: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    var body: some View {
        SettingsScreen(title: "Вход коуча") {
            Label("Это ключ от всех данных: не отправляйте его клиентам.", systemImage: "exclamationmark.triangle")
                .foregroundStyle(p.warning)
                .frame(maxWidth: .infinity, alignment: .leading)
            Text("Откройте ссылку на другом устройстве, чтобы вести тот же кабинет.")
                .foregroundStyle(p.secondary)
                .frame(maxWidth: .infinity, alignment: .leading)
            LinkCard(Codes.coachLink(cabinet.account.code))
        }
    }
}
