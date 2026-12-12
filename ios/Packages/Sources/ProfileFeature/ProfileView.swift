import SwiftUI
import Core
import DesignSystem
import SharedViews

/// Профиль по аватару: у коуча шесть строк настроек, у клиента тема; ниже входы и версия.
public struct ProfileView: View {
    @Environment(\.palette) private var p
    let account: Account
    let accounts: [Account]
    let theme: ThemeStore
    let version: String
    let onSwitch: (Account) -> Void
    let onAdd: () -> Void
    let onSignOut: (Account) -> Void
    let onClose: () -> Void

    @State private var confirmSignOut = false

    public init(account: Account, accounts: [Account], theme: ThemeStore, version: String,
                onSwitch: @escaping (Account) -> Void, onAdd: @escaping () -> Void,
                onSignOut: @escaping (Account) -> Void, onClose: @escaping () -> Void) {
        self.account = account
        self.accounts = accounts
        self.theme = theme
        self.version = version
        self.onSwitch = onSwitch
        self.onAdd = onAdd
        self.onSignOut = onSignOut
        self.onClose = onClose
    }

    public var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 20) {
                    VStack(spacing: 8) {
                        PhotoHeader()
                        Text(account.name).font(.screenTitle).multilineTextAlignment(.center)
                        Tag(account.role == .coach ? "Коуч" : "Клиент", color: p.accent)
                    }
                    .frame(maxWidth: .infinity)
                    .padding(.top, 8)

                    if account.role == .coach {
                        CoachSettingsRows(theme: theme)
                    } else {
                        Card(padding: 14) {
                            NavigationLink { ClientDataEditor() } label: {
                                HStack(spacing: 12) {
                                    Image(systemName: "person.text.rectangle").foregroundStyle(p.accent).frame(width: 24)
                                    ValueRow("Мои данные", subtitle: "Имя, связь, часовой пояс", showsChevron: true)
                                }
                            }
                            .buttonStyle(.plain)
                        }
                        SectionLabel("Тема")
                        ThemePicker(theme: theme)
                    }

                    SectionLabel("Входы на этом телефоне")
                    Card(padding: 12) {
                        VStack(spacing: 0) {
                            ForEach(accounts) { a in
                                Button {
                                    onSwitch(a)
                                } label: {
                                    HStack(spacing: 12) {
                                        AvatarView(initials: Fmt.initials(a.name), size: 36)
                                        VStack(alignment: .leading, spacing: 2) {
                                            Text(a.name).foregroundStyle(p.text)
                                            Text(a.role == .coach ? "Кабинет коуча" : "Клиент · \(a.coachName)")
                                                .font(.subheadline)
                                                .foregroundStyle(p.secondary)
                                        }
                                        Spacer()
                                        if a.id == account.id {
                                            Image(systemName: "checkmark").foregroundStyle(p.accent)
                                        }
                                    }
                                    .padding(.vertical, 8)
                                    .contentShape(Rectangle())
                                }
                                .buttonStyle(.plain)
                                RowDivider(inset: 48)
                            }
                            Button(action: onAdd) {
                                HStack(spacing: 12) {
                                    Image(systemName: "plus")
                                        .frame(width: 36, height: 36)
                                    Text("Добавить вход")
                                    Spacer()
                                }
                                .foregroundStyle(p.accent)
                                .padding(.vertical, 8)
                                .contentShape(Rectangle())
                            }
                            .buttonStyle(.plain)
                        }
                    }

                    Button(role: .destructive) {
                        confirmSignOut = true
                    } label: {
                        Text("Выйти из этого входа")
                            .foregroundStyle(p.danger)
                            .frame(maxWidth: .infinity, minHeight: 48)
                    }
                    .confirmationDialog("Выйти из входа «\(account.name)»?", isPresented: $confirmSignOut, titleVisibility: .visible) {
                        Button("Выйти", role: .destructive) { onSignOut(account) }
                    } message: {
                        Text("Данные останутся на сервере. Чтобы войти снова, понадобится ссылка или код.")
                    }

                    Text(version)
                        .font(.footnote)
                        .foregroundStyle(p.tertiary)
                }
                .padding(.horizontal, 20)
                .padding(.bottom, 32)
            }
            .screenBackground()
            .navigationTitle("Профиль")
            .inlineNavigationTitle()
            .toolbar {
                ToolbarItem(placement: .confirmationAction) {
                    Button("Готово", action: onClose)
                }
            }
        }
    }
}

/// Сетка образцов тем: нажал, и всё приложение сразу перекрасилось.
struct ThemePicker: View {
    @Environment(\.palette) private var p
    let theme: ThemeStore

    private let columns = [GridItem(.flexible(), spacing: 12), GridItem(.flexible(), spacing: 12)]

    var body: some View {
        LazyVGrid(columns: columns, spacing: 12) {
            ForEach(ThemeChoice.allCases) { choice in
                Button {
                    theme.select(choice)
                } label: {
                    ThemeSwatch(choice: choice, selected: theme.choice == choice)
                }
                .buttonStyle(.plain)
            }
        }
    }
}

struct ThemeSwatch: View {
    @Environment(\.palette) private var p
    let choice: ThemeChoice
    let selected: Bool

    var body: some View {
        let light = choice.palette(for: .light)
        let dark = choice.palette(for: .dark)
        VStack(alignment: .leading, spacing: 10) {
            HStack(spacing: 0) {
                preview(light)
                if choice == .system { preview(dark) }
            }
            .frame(height: 64)
            .clipShape(RoundedRectangle(cornerRadius: 12, style: .continuous))
            VStack(alignment: .leading, spacing: 2) {
                Text(choice.title).font(.subheadline.weight(.semibold)).foregroundStyle(p.text)
                Text(choice.subtitle).font(.caption).foregroundStyle(p.secondary).lineLimit(1)
            }
        }
        .padding(10)
        .background(p.card, in: RoundedRectangle(cornerRadius: 16, style: .continuous))
        .overlay(
            RoundedRectangle(cornerRadius: 16, style: .continuous)
                .stroke(selected ? p.accent : p.separator, lineWidth: selected ? 2 : 1)
        )
        .accessibilityAddTraits(selected ? .isSelected : [])
    }

    private func preview(_ t: Palette) -> some View {
        ZStack(alignment: .bottomLeading) {
            t.background
            VStack(alignment: .leading, spacing: 5) {
                RoundedRectangle(cornerRadius: 3).fill(t.text.opacity(0.8)).frame(width: 34, height: 6)
                RoundedRectangle(cornerRadius: 6).fill(t.card).frame(height: 18)
                    .overlay(alignment: .leading) {
                        Circle().fill(t.accent).frame(width: 8, height: 8).padding(.leading, 6)
                    }
            }
            .padding(8)
        }
    }
}
