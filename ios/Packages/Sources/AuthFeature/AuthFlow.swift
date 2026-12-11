import SwiftUI
import UIKit
import Core
import DesignSystem

/// Что умеет экран входа. Саму работу с сервером делает приложение (AppFeature).
public struct AuthActions {
    public var openCoach: (String) async throws -> Void
    public var createCabinet: (String) async throws -> Void
    public var joinClient: (String) async throws -> Void

    public init(openCoach: @escaping (String) async throws -> Void,
                createCabinet: @escaping (String) async throws -> Void,
                joinClient: @escaping (String) async throws -> Void) {
        self.openCoach = openCoach
        self.createCabinet = createCabinet
        self.joinClient = joinClient
    }
}

/// Вход: «Я коуч» или «Я клиент».
public struct AuthFlow: View {
    @Environment(\.palette) private var p
    let actions: AuthActions
    let onCancel: (() -> Void)?

    public init(actions: AuthActions, onCancel: (() -> Void)? = nil) {
        self.actions = actions
        self.onCancel = onCancel
    }

    public var body: some View {
        NavigationStack {
            VStack(alignment: .leading, spacing: 0) {
                Spacer()
                VStack(alignment: .leading, spacing: 12) {
                    Text("Коуч")
                        .font(.system(size: 44, weight: .semibold, design: .serif))
                    Text("Сессии, задания и прогресс клиентов в одном месте.")
                        .font(.title3)
                        .foregroundStyle(p.secondary)
                }
                Spacer()
                VStack(spacing: 12) {
                    NavigationLink {
                        CoachEntryView(actions: actions)
                    } label: {
                        Text("Я коуч")
                    }
                    .buttonStyle(.primary)
                    NavigationLink {
                        ClientEntryView(actions: actions)
                    } label: {
                        Text("Я клиент")
                    }
                    .buttonStyle(.secondary)
                }
                .padding(.bottom, 12)
            }
            .padding(.horizontal, 24)
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
            .screenBackground()
            .toolbar {
                if let onCancel {
                    ToolbarItem(placement: .cancellationAction) {
                        Button("Отмена", action: onCancel)
                    }
                }
            }
        }
    }
}

/// Коуч: открыть свой кабинет по ссылке или коду, или создать новый.
struct CoachEntryView: View {
    @Environment(\.palette) private var p
    let actions: AuthActions
    @State private var code = ""
    @State private var name = ""
    @State private var busy = false
    @State private var error: String?
    @State private var creating = false

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 20) {
                ScreenHeader(creating ? "Новый кабинет" : "Вход для коуча")
                Picker("", selection: $creating) {
                    Text("У меня есть кабинет").tag(false)
                    Text("Создать новый").tag(true)
                }
                .pickerStyle(.segmented)

                if creating {
                    VStack(alignment: .leading, spacing: 8) {
                        SectionLabel("Как вас зовут")
                        TextField("Имя и фамилия", text: $name)
                            .textContentType(.name)
                            .fieldStyle()
                    }
                    Button {
                        run { try await actions.createCabinet(name.trimmingCharacters(in: .whitespaces)) }
                    } label: {
                        label("Создать кабинет")
                    }
                    .buttonStyle(.primary)
                    .disabled(busy || name.trimmingCharacters(in: .whitespaces).isEmpty)
                } else {
                    VStack(alignment: .leading, spacing: 8) {
                        SectionLabel("Ссылка или код кабинета")
                        TextField("https://…#coach=k…", text: $code, axis: .vertical)
                            .textInputAutocapitalization(.never)
                            .autocorrectionDisabled()
                            .lineLimit(1...3)
                            .fieldStyle()
                        Text("В веб-версии: профиль → «Войти с другого устройства». Скопируйте её и вставьте сюда.")
                            .font(.footnote)
                            .foregroundStyle(p.secondary)
                    }
                    HStack(spacing: 12) {
                        Button {
                            if let s = UIPasteboard.general.string { code = s }
                        } label: {
                            Text("Вставить")
                        }
                        .buttonStyle(.secondary)
                        Button {
                            run { try await actions.openCoach(code) }
                        } label: {
                            label("Войти")
                        }
                        .buttonStyle(.primary)
                        .disabled(busy || code.trimmingCharacters(in: .whitespaces).isEmpty)
                    }
                }
                if let error {
                    Text(error)
                        .font(.subheadline)
                        .foregroundStyle(p.danger)
                }
            }
            .padding(.horizontal, 20)
            .padding(.bottom, 32)
        }
        .screenBackground()
        .navigationBarTitleDisplayMode(.inline)
        .onChange(of: creating) { _, _ in error = nil }
    }

    @ViewBuilder private func label(_ text: String) -> some View {
        if busy { ProgressView().tint(p.onAccent) } else { Text(text) }
    }

    private func run(_ work: @escaping () async throws -> Void) {
        busy = true
        error = nil
        Task {
            do { try await work() } catch { self.error = error.localizedDescription }
            busy = false
        }
    }
}

/// Клиент: вход по приглашению от коуча.
struct ClientEntryView: View {
    @Environment(\.palette) private var p
    let actions: AuthActions
    @State private var code = ""
    @State private var busy = false
    @State private var error: String?

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 20) {
                ScreenHeader("Вход для клиента")
                VStack(alignment: .leading, spacing: 8) {
                    SectionLabel("Приглашение от коуча")
                    TextField("https://…#join=c…", text: $code, axis: .vertical)
                        .textInputAutocapitalization(.never)
                        .autocorrectionDisabled()
                        .lineLimit(1...3)
                        .fieldStyle()
                    Text("Коуч присылает ссылку-приглашение. Скопируйте её целиком и вставьте сюда.")
                        .font(.footnote)
                        .foregroundStyle(p.secondary)
                }
                HStack(spacing: 12) {
                    Button {
                        if let s = UIPasteboard.general.string { code = s }
                    } label: {
                        Text("Вставить")
                    }
                    .buttonStyle(.secondary)
                    Button {
                        busy = true
                        error = nil
                        Task {
                            do { try await actions.joinClient(code) } catch { self.error = error.localizedDescription }
                            busy = false
                        }
                    } label: {
                        if busy { ProgressView().tint(p.onAccent) } else { Text("Войти") }
                    }
                    .buttonStyle(.primary)
                    .disabled(busy || code.trimmingCharacters(in: .whitespaces).isEmpty)
                }
                if let error {
                    Text(error)
                        .font(.subheadline)
                        .foregroundStyle(p.danger)
                }
            }
            .padding(.horizontal, 20)
            .padding(.bottom, 32)
        }
        .screenBackground()
        .navigationBarTitleDisplayMode(.inline)
    }
}
