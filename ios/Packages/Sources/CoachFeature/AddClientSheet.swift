import SwiftUI
import Core
import DesignSystem
import SharedViews

/// Новый клиент в два шага: имя, потом ссылка-приглашение.
struct AddClientSheet: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    @State private var name = ""
    @State private var code: String?
    @State private var saving = false
    @State private var error: String?
    /// Клиент уже создан, но ссылку получить не вышло: второй раз не создаём.
    @State private var clientId: String?
    @FocusState private var focused: Bool

    private var cleanName: String { name.trimmingCharacters(in: .whitespacesAndNewlines) }

    var body: some View {
        if let code {
            InviteView(code: code, name: cleanName.split(separator: " ").first.map(String.init) ?? cleanName)
        } else {
            FormSheet("Новый клиент", button: saving ? "Создаём ссылку…" : clientId == nil ? "Добавить" : "Получить ссылку", error: error,
                      enabled: !cleanName.isEmpty && !saving, action: add) {
                TextField("Имя и фамилия", text: $name)
                    .focused($focused)
                    .submitLabel(.done)
                    .fieldStyle()
                    .disabled(clientId != nil)
                Hint("Дальше получите ссылку-приглашение, по ней клиент войдёт в свой кабинет.")
            }
            .presentationDetents([.medium])
            .onAppear { focused = true }
        }
    }

    private func add() {
        let id = clientId ?? NewId.make()
        clientId = id
        // Запись могла не дойти до сервера: тогда клиента в списке уже нет, создаём снова.
        if cabinet.snapshot.client(id) == nil {
            cabinet.perform(Action.newClient(cleanName, id: id), notice: "Клиент добавлен")
        }
        saving = true
        error = nil
        Task {
            defer { saving = false }
            do { code = try await cabinet.actions.invite(id) } catch {
                self.error = "Клиент добавлен, но ссылку создать не получилось. Проверьте интернет и попробуйте ещё раз"
            }
        }
    }
}
