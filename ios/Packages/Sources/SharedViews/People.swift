import SwiftUI
import Core
import DesignSystem

private let decoded = NSCache<NSString, CGImage>()

/// Картинка из `data:image/…`. Декодируется один раз, не на каждую перерисовку.
public struct DataImage: View {
    @Environment(\.palette) private var p
    let url: String
    let fills: Bool
    @State private var image: CGImage?
    public init(url: String, fills: Bool) {
        self.url = url
        self.fills = fills
        _image = State(initialValue: decoded.object(forKey: url as NSString))
    }
    public var body: some View {
        Group {
            if let image {
                Image(decorative: image, scale: 1).resizable().aspectRatio(contentMode: fills ? .fill : .fit)
            } else {
                p.fill
            }
        }
        .task(id: url) {
            let url = self.url
            if let ready = decoded.object(forKey: url as NSString) {
                image = ready
                return
            }
            image = await Task.detached { PhotoData.image(url) }.value
            if let image { decoded.setObject(image, forKey: url as NSString) }
        }
    }
}

/// Кружок с фото человека, а без фото с инициалами.
public struct PersonAvatar: View {
    let name: String
    let photo: String
    let size: CGFloat
    public init(_ name: String, photo: String, size: CGFloat = 40) {
        self.name = name
        self.photo = photo
        self.size = size
    }
    public init(_ client: Client, size: CGFloat = 40) { self.init(client.name, photo: client.photo, size: size) }
    public var body: some View {
        if photo.isEmpty {
            AvatarView(initials: Fmt.initials(name), size: size)
        } else {
            DataImage(url: photo, fills: true).frame(width: size, height: size).clipShape(Circle()).accessibilityHidden(true)
        }
    }
}

/// Кнопка-аватар в углу заголовка: открывает профиль.
public struct ProfileButton: View {
    @Environment(Cabinet.self) private var cabinet
    let action: () -> Void
    public init(action: @escaping () -> Void) { self.action = action }
    public var body: some View {
        Button(action: action) { PersonAvatar(cabinet.myName, photo: cabinet.myPhoto, size: 40) }
            .buttonStyle(.plain)
            .accessibilityLabel("Профиль")
    }
}

/// Контакт: телефон, Telegram или сайт открываются нажатием.
public struct ContactRow: View {
    @Environment(\.palette) private var p
    let contact: String
    public init(_ contact: String) { self.contact = contact }
    public var body: some View {
        if let url = Fmt.contactURL(contact) {
            Link(destination: url) {
                HStack(spacing: 12) {
                    Text("Связь").foregroundStyle(p.text)
                    Spacer(minLength: 8)
                    Text(contact).foregroundStyle(p.accent).multilineTextAlignment(.trailing)
                }
                .padding(.vertical, 11)
                .contentShape(Rectangle())
            }
        } else {
            ValueRow("Связь", value: contact).textSelection(.enabled)
        }
    }
}

/// Страница коуча, как её видит клиент: о себе, подход, формат, стоимость и правила.
public struct CoachInfo: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    public init() {}

    private struct Line: Identifiable {
        let id: String
        let value: String
    }

    public var body: some View {
        let c = cabinet.snapshot.profile
        if !c.contact.isEmpty || !c.timeZone.isEmpty {
            SectionHeader("Контакты")
            Card(padding: 14) {
                VStack(spacing: 0) {
                    if !c.contact.isEmpty { ContactRow(c.contact) }
                    if !c.contact.isEmpty && !c.timeZone.isEmpty { RowDivider() }
                    if !c.timeZone.isEmpty { ValueRow("Часовой пояс", value: Fmt.zone(c.timeZone, now: cabinet.now)) }
                }
            }
        }
        if !c.about.isEmpty { TextSection("О себе", c.about) }
        if !c.approach.isEmpty { TextSection("Специализация и подход", c.approach) }
        SectionHeader("Формат работы")
        RowsCard([Line(id: "Длительность сессии", value: Fmt.duration(c.duration)),
                  Line(id: "Формат", value: c.format),
                  Line(id: "Стоимость", value: c.tariffs.isEmpty ? c.priceText : "")].filter { !$0.value.isEmpty }) { ValueRow($0.id, value: $0.value) }
        if !c.tariffs.isEmpty {
            SectionHeader("Стоимость")
            TariffsCard(c.tariffs)
            Hint("Оплата напрямую коучу. Пакет оплачивается сразу, сессии из него списываются по мере встреч.")
        }
        if !c.rules.isEmpty { TextSection("Правила переноса и отмены", c.rules) }
    }
}
