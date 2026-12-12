import SwiftUI
import PhotosUI
import Core
import DesignSystem
import SharedViews

/// Фото в шапке профиля: выбрать, кадрировать, удалить.
struct PhotoHeader: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    @State private var asking = false
    @State private var picking = false
    @State private var picked: PhotosPickerItem?
    @State private var cropping: Crop?

    struct Crop: Identifiable {
        let id = UUID()
        let image: CGImage
    }

    var body: some View {
        let photo = cabinet.myPhoto
        Button { if photo.isEmpty { picking = true } else { asking = true } } label: {
            PersonAvatar(cabinet.myName, photo: photo, size: 84)
                .overlay(alignment: .bottomTrailing) {
                    Image(systemName: "camera.fill")
                        .font(.system(size: 12)).foregroundStyle(p.onAccent)
                        .frame(width: 28, height: 28)
                        .background(p.accent, in: Circle())
                        .overlay(Circle().stroke(p.background, lineWidth: 2))
                }
        }
        .buttonStyle(.plain)
        .disabled(!cabinet.snapshot.isLoaded)
        .accessibilityLabel(photo.isEmpty ? "Добавить фото профиля" : "Изменить фото профиля")
        .confirmationDialog("Фото профиля", isPresented: $asking, titleVisibility: .visible) {
            Button("Выбрать другое") { picking = true }
            Button("Удалить фото", role: .destructive) { cabinet.setPhoto("", notice: "Фото удалено") }
            Button("Отмена", role: .cancel) {}
        } message: {
            Text("Фото видит \(cabinet.account.role == .coach ? "каждый ваш клиент" : "ваш коуч").")
        }
        .photosPicker(isPresented: $picking, selection: $picked, matching: .images)
        .onChange(of: picked) {
            guard let item = picked else { return }
            picked = nil
            Task {
                let bytes = try? await item.loadTransferable(type: Data.self)
                let image = await Task.detached { bytes.flatMap(PhotoData.preview) }.value
                if let image { cropping = Crop(image: image) } else { cabinet.notice = Notice("Не получилось открыть фото", isError: true) }
            }
        }
        .sheet(item: $cropping) { CropSheet(image: $0.image) }
    }
}

extension Cabinet {
    func setPhoto(_ url: String, notice text: String) {
        if account.role == .coach {
            var p = snapshot.profile
            p.photo = url
            perform(p.change, notice: text)
        } else if var me {
            me.photo = url
            perform(me.change, notice: text)
        }
    }
}

/// Кадрировать фото: двигать одним пальцем, приближать двумя.
private struct CropSheet: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    @Environment(\.dismiss) private var dismiss
    let image: CGImage
    private let side: CGFloat = 280
    @State private var zoom: CGFloat = 1
    @State private var shift: CGSize = .zero
    @GestureState private var dragging: CGSize = .zero
    @GestureState private var pinching: CGFloat = 1

    var body: some View {
        let z = clamp(zoom * pinching), s = fit(CGSize(width: shift.width + dragging.width, height: shift.height + dragging.height), z)
        FormSheet("Кадрируйте фото", button: "Готово", action: save) {
            Image(decorative: image, scale: 1).resizable()
                .frame(width: size(z).width, height: size(z).height)
                .offset(s)
                .frame(width: side, height: side)
                .clipShape(Circle())
                .overlay(Circle().stroke(p.separator, lineWidth: 1))
                .contentShape(Rectangle())
                .highPriorityGesture(
                    DragGesture().updating($dragging) { v, t, _ in t = v.translation }
                        .onEnded { v in shift = fit(CGSize(width: shift.width + v.translation.width, height: shift.height + v.translation.height), zoom) }
                )
                .simultaneousGesture(
                    MagnifyGesture().updating($pinching) { v, t, _ in t = v.magnification }
                        .onEnded { v in
                            zoom = clamp(zoom * v.magnification)
                            shift = fit(shift, zoom)
                        }
                )
                .padding(.vertical, 12)
            HStack(spacing: 12) {
                Image(systemName: "photo").font(.footnote)
                Slider(value: $zoom, in: 1...4).tint(p.accent).accessibilityLabel("Масштаб")
                Image(systemName: "photo").font(.title3)
            }
            .foregroundStyle(p.secondary)
            .onChange(of: zoom) { shift = fit(shift, zoom) }
            Hint("Двигайте фото пальцем, приближайте ползунком или двумя пальцами.")
        }
    }

    private func clamp(_ z: CGFloat) -> CGFloat { min(max(z, 1), 4) }
    private func size(_ z: CGFloat) -> CGSize {
        let k = side / CGFloat(min(image.width, image.height)) * z
        return CGSize(width: CGFloat(image.width) * k, height: CGFloat(image.height) * k)
    }
    /// Не даём краю фото зайти внутрь круга.
    private func fit(_ s: CGSize, _ z: CGFloat) -> CGSize {
        let x = max(0, (size(z).width - side) / 2), y = max(0, (size(z).height - side) / 2)
        return CGSize(width: min(max(s.width, -x), x), height: min(max(s.height, -y), y))
    }
    private func save() {
        guard let url = PhotoData.avatar(image, zoom: zoom, dx: shift.width / side, dy: shift.height / side) else {
            cabinet.notice = Notice("Не получилось сохранить фото", isError: true)
            return dismiss()
        }
        cabinet.setPhoto(url, notice: "Фото сохранено")
        dismiss()
    }
}
