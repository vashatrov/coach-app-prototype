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
                link("Правила отмены", "calendar.badge.exclamationmark", profile.rules.isEmpty ? "Не заданы" : "") { RulesView() }
                RowDivider(inset: 36)
                link("Анкета", "square.and.pencil", profile.intakeOn ? "Включена" : "Выключена") { IntakeSettings() }
                RowDivider(inset: 36)
                link("Тема", "circle.lefthalf.filled", theme.choice.title) { ThemeScreen(theme: theme) }
                RowDivider(inset: 36)
                link("Режим работы", "clock") { WorkHoursView() }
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
struct SettingsScreen<Content: View>: View {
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

private struct IntakeSettings: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    @State private var question = ""
    @FocusState private var typing: Bool

    var body: some View {
        let profile = cabinet.snapshot.profile
        SettingsScreen(title: "Анкета") {
            Card(padding: 14) {
                Toggle("Выдавать новым клиентам", isOn: Binding(get: { profile.intakeOn }, set: { cabinet.setIntake(on: $0) }))
                    .tint(p.accent)
            }
            Hint("Новый клиент получит анкету сразу после приглашения. Ответы появятся в его карточке до первой встречи.")
            SectionHeader("Вопросы")
            Card(padding: 14) {
                VStack(spacing: 0) {
                    ForEach(Array(profile.questions.enumerated()), id: \.element.id) { i, q in
                        HStack(alignment: .top, spacing: 8) {
                            Text("\(i + 1). \(q.text)").frame(maxWidth: .infinity, alignment: .leading)
                            Button { cabinet.removeQuestion(q.id) } label: {
                                Image(systemName: "trash").font(.footnote).foregroundStyle(p.tertiary).frame(width: 36, height: 28)
                            }
                            .buttonStyle(.plain)
                            .accessibilityLabel("Удалить вопрос: \(q.text)")
                        }
                        .padding(.vertical, 11)
                        RowDivider()
                    }
                    HStack(spacing: 10) {
                        Image(systemName: "plus").foregroundStyle(p.accent).frame(width: 24)
                        TextField("Новый вопрос", text: $question, axis: .vertical).focused($typing).lineLimit(1...4)
                        if !question.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
                            Button("Добавить") {
                                cabinet.addQuestion(question)
                                question = ""
                                typing = false
                            }
                            .font(.subheadline.weight(.semibold)).foregroundStyle(p.accent)
                        }
                    }
                    .frame(minHeight: 46)
                }
            }
            Hint("Пишите вопросы так, как задали бы их на первой встрече. Клиент отвечает текстом.")
            if profile.questions != NewCabinet.defaultQuestions {
                Button("Вернуть вопросы по умолчанию") { cabinet.resetQuestions() }.foregroundStyle(p.accent).frame(minHeight: 44)
            }
        }
        .disabled(!cabinet.snapshot.isLoaded)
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
