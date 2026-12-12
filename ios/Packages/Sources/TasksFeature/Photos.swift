import SwiftUI
import PhotosUI
import Core
import DesignSystem
import SharedViews

/// Картинка из `data:image/…`. Декодируется один раз, не на каждую перерисовку.
private struct DataImage: View {
    @Environment(\.palette) private var p
    let url: String
    let fills: Bool
    @State private var image: CGImage?
    var body: some View {
        Group {
            if let image {
                Image(decorative: image, scale: 1).resizable().aspectRatio(contentMode: fills ? .fill : .fit)
            } else {
                p.fill
            }
        }
        .task(id: url) {
            let url = self.url
            image = await Task.detached { PhotoData.image(url) }.value
        }
    }
}

/// «Фото» на экране задания.
struct PhotoSection: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    let task: TaskItem
    @State private var picked: PhotosPickerItem?
    @State private var working = false
    @State private var opened: TaskPhoto?

    var body: some View {
        let photos = cabinet.snapshot.photos(of: task.id)
        SectionHeader("Фото" + (photos.isEmpty ? "" : " · \(photos.count)"))
        LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 8), count: 4), spacing: 8) {
            ForEach(photos) { photo in
                Button { opened = photo } label: { cell { DataImage(url: photo.thumbnail, fills: true) } }
                    .buttonStyle(.plain)
                    .accessibilityLabel("Открыть фото")
            }
            PhotosPicker(selection: $picked, matching: .images) {
                cell {
                    VStack(spacing: 4) {
                        if working { ProgressView() } else { Image(systemName: "camera") }
                        Text("Добавить").font(.caption2)
                    }
                    .foregroundStyle(p.accent)
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
                    .background(p.card)
                }
            }
            .buttonStyle(.plain)
            .disabled(working)
        }
        Hint(cabinet.account.role == .coach ? "Фото видите вы и клиент. Удалить можно только свои."
             : "Прикрепите фото результата или скриншот. Фото увидит коуч.")
            .onChange(of: picked) { add() }
            .sheet(item: $opened) { PhotoViewer(photo: $0) }
    }

    private func cell<C: View>(@ViewBuilder _ content: () -> C) -> some View {
        let body = content()
        return Color.clear
            .aspectRatio(1, contentMode: .fit)
            .overlay { body }
            .clipShape(RoundedRectangle(cornerRadius: 12, style: .continuous))
            .contentShape(RoundedRectangle(cornerRadius: 12, style: .continuous))
    }

    private func add() {
        guard let item = picked else { return }
        picked = nil
        working = true
        Task {
            let bytes = try? await item.loadTransferable(type: Data.self)
            await cabinet.addPhoto(bytes ?? Data(), to: task.id)
            working = false
        }
    }
}

/// Фото во весь экран. Пока грузится полное, видна уменьшенная копия.
private struct PhotoViewer: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    @Environment(\.dismiss) private var dismiss
    let photo: TaskPhoto
    @State private var full: String?
    @State private var failed = false
    @State private var deleting = false

    var body: some View {
        NavigationStack {
            VStack(spacing: 12) {
                DataImage(url: full ?? photo.thumbnail, fills: false)
                    .blur(radius: full == nil ? 6 : 0)
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
                    .overlay { if full == nil && !failed { ProgressView() } }
                    .accessibilityLabel("Фото к заданию")
                Text(caption).font(.footnote).foregroundStyle(failed ? p.danger : p.secondary)
            }
            .padding(16)
            .screenBackground()
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("Закрыть") { dismiss() } }
                if photo.by == cabinet.account.role {
                    ToolbarItem(placement: .destructiveAction) { Button("Удалить", role: .destructive) { deleting = true }.foregroundStyle(p.danger) }
                }
            }
        }
        .confirmationDialog("Удалить фото?", isPresented: $deleting, titleVisibility: .visible) {
            Button("Удалить", role: .destructive) {
                cabinet.delete(photo)
                dismiss()
            }
            Button("Не удалять", role: .cancel) {}
        } message: { Text("Восстановить его не получится.") }
        .task {
            do {
                let data = try await cabinet.photo(photo.id)
                if data.isEmpty { failed = true } else { full = data }
            } catch { failed = true }
        }
    }

    private var caption: String {
        if failed { return "Полное фото не загрузилось. Проверьте интернет и откройте ещё раз" }
        let mine = photo.by == cabinet.account.role
        let who = mine ? "Вы" : photo.by == .coach ? "Коуч" : cabinet.snapshot.client(photo.clientId)?.firstName ?? "Клиент"
        return who + (photo.at.map { " · \(Fmt.stamp($0))" } ?? "")
    }
}
