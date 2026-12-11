import SwiftUI

public extension Font {
    /// Крупные заголовки экранов: шрифт с засечками, спокойный и «дорогой».
    static let screenTitle = Font.system(size: 34, weight: .semibold, design: .serif)
    static let cardTitle = Font.system(size: 20, weight: .semibold, design: .serif)
    static let sectionLabel = Font.system(size: 13, weight: .semibold)
}

public extension View {
    /// Фон экрана из темы, под всей областью, включая края.
    func screenBackground() -> some View {
        modifier(ScreenBackground())
    }
}

private struct ScreenBackground: ViewModifier {
    @Environment(\.palette) private var p
    func body(content: Content) -> some View {
        content
            .foregroundStyle(p.text)
            .background(p.background.ignoresSafeArea())
            .toolbarBackground(p.background, for: .navigationBar)
            .toolbarBackground(p.card, for: .tabBar)
    }
}

/// Заголовок экрана с подписью и кнопкой справа (аватар профиля).
public struct ScreenHeader<Trailing: View>: View {
    @Environment(\.palette) private var p
    let title: String
    let subtitle: String?
    let trailing: Trailing

    public init(_ title: String, subtitle: String? = nil, @ViewBuilder trailing: () -> Trailing) {
        self.title = title
        self.subtitle = subtitle
        self.trailing = trailing()
    }

    public var body: some View {
        HStack(alignment: .center, spacing: 12) {
            VStack(alignment: .leading, spacing: 2) {
                if let subtitle {
                    Text(subtitle)
                        .font(.subheadline)
                        .foregroundStyle(p.secondary)
                }
                Text(title)
                    .font(.screenTitle)
                    .foregroundStyle(p.text)
            }
            Spacer(minLength: 0)
            trailing
        }
        .padding(.top, 8)
    }
}

public extension ScreenHeader where Trailing == EmptyView {
    init(_ title: String, subtitle: String? = nil) {
        self.init(title, subtitle: subtitle) { EmptyView() }
    }
}

/// Карточка: основной блок на всех экранах.
public struct Card<Content: View>: View {
    @Environment(\.palette) private var p
    let padding: CGFloat
    let content: Content

    public init(padding: CGFloat = 16, @ViewBuilder content: () -> Content) {
        self.padding = padding
        self.content = content()
    }

    public var body: some View {
        content
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(padding)
            .background(p.card, in: RoundedRectangle(cornerRadius: 18, style: .continuous))
    }
}

/// Подпись над блоком: «Следующая сессия», «Нужно решить».
public struct SectionLabel: View {
    @Environment(\.palette) private var p
    let text: String
    public init(_ text: String) { self.text = text }
    public var body: some View {
        Text(text.uppercased())
            .font(.sectionLabel)
            .kerning(0.6)
            .foregroundStyle(p.secondary)
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(.horizontal, 4)
    }
}

/// Кружок с инициалами.
public struct AvatarView: View {
    @Environment(\.palette) private var p
    let initials: String
    let size: CGFloat

    public init(initials: String, size: CGFloat = 40) {
        self.initials = initials
        self.size = size
    }

    public var body: some View {
        Text(initials)
            .font(.system(size: size * 0.38, weight: .semibold, design: .serif))
            .foregroundStyle(p.accent)
            .frame(width: size, height: size)
            .background(p.accentSoft, in: Circle())
            .accessibilityHidden(true)
    }
}

/// Строка списка: аватар или значок слева, текст, справа подпись и стрелка.
public struct ListRow<Leading: View>: View {
    @Environment(\.palette) private var p
    let title: String
    let subtitle: String?
    let showsChevron: Bool
    let leading: Leading

    public init(_ title: String, subtitle: String? = nil, showsChevron: Bool = true, @ViewBuilder leading: () -> Leading) {
        self.title = title
        self.subtitle = subtitle
        self.showsChevron = showsChevron
        self.leading = leading()
    }

    public var body: some View {
        HStack(spacing: 12) {
            leading
            VStack(alignment: .leading, spacing: 2) {
                Text(title)
                    .font(.body)
                    .foregroundStyle(p.text)
                    .lineLimit(1)
                if let subtitle, !subtitle.isEmpty {
                    Text(subtitle)
                        .font(.subheadline)
                        .foregroundStyle(p.secondary)
                        .lineLimit(1)
                }
            }
            Spacer(minLength: 0)
            if showsChevron {
                Image(systemName: "chevron.right")
                    .font(.footnote.weight(.semibold))
                    .foregroundStyle(p.tertiary)
            }
        }
        .padding(.vertical, 10)
        .contentShape(Rectangle())
    }
}

/// Тонкая линия между строками внутри карточки.
public struct RowDivider: View {
    @Environment(\.palette) private var p
    let inset: CGFloat
    public init(inset: CGFloat = 0) { self.inset = inset }
    public var body: some View {
        Rectangle()
            .fill(p.separator)
            .frame(height: 0.5)
            .padding(.leading, inset)
    }
}

/// Пустое состояние: единственное место, где объясняем словами (правило редизайна).
public struct EmptyState: View {
    @Environment(\.palette) private var p
    let icon: String
    let title: String
    let text: String?

    public init(icon: String, title: String, text: String? = nil) {
        self.icon = icon
        self.title = title
        self.text = text
    }

    public var body: some View {
        VStack(spacing: 10) {
            Image(systemName: icon)
                .font(.system(size: 30, weight: .light))
                .foregroundStyle(p.accent)
            Text(title)
                .font(.cardTitle)
                .foregroundStyle(p.text)
                .multilineTextAlignment(.center)
            if let text {
                Text(text)
                    .font(.subheadline)
                    .foregroundStyle(p.secondary)
                    .multilineTextAlignment(.center)
            }
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, 28)
        .padding(.horizontal, 16)
    }
}

/// Заглушка для экранов, которые появятся в следующих пакетах.
public struct ComingSoon: View {
    let title: String
    let package: String
    let icon: String

    public init(_ title: String, package: String, icon: String) {
        self.title = title
        self.package = package
        self.icon = icon
    }

    public var body: some View {
        Card {
            EmptyState(icon: icon, title: title, text: "Появится в пакете \(package)")
        }
    }
}

public struct PrimaryButtonStyle: ButtonStyle {
    @Environment(\.palette) private var p
    @Environment(\.isEnabled) private var enabled
    public init() {}
    public func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.body.weight(.semibold))
            .foregroundStyle(p.onAccent)
            .frame(maxWidth: .infinity, minHeight: 52)
            .background(p.accent.opacity(enabled ? (configuration.isPressed ? 0.8 : 1) : 0.4),
                        in: RoundedRectangle(cornerRadius: 14, style: .continuous))
    }
}

public struct SecondaryButtonStyle: ButtonStyle {
    @Environment(\.palette) private var p
    public init() {}
    public func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.body.weight(.semibold))
            .foregroundStyle(p.accent)
            .frame(maxWidth: .infinity, minHeight: 52)
            .background(p.accentSoft.opacity(configuration.isPressed ? 0.6 : 1),
                        in: RoundedRectangle(cornerRadius: 14, style: .continuous))
    }
}

public extension ButtonStyle where Self == PrimaryButtonStyle {
    static var primary: PrimaryButtonStyle { PrimaryButtonStyle() }
}

public extension ButtonStyle where Self == SecondaryButtonStyle {
    static var secondary: SecondaryButtonStyle { SecondaryButtonStyle() }
}

/// Поле ввода в стиле темы.
public struct FieldStyle: ViewModifier {
    @Environment(\.palette) private var p
    public init() {}
    public func body(content: Content) -> some View {
        content
            .padding(.horizontal, 14)
            .frame(minHeight: 50)
            .background(p.card, in: RoundedRectangle(cornerRadius: 14, style: .continuous))
            .overlay(RoundedRectangle(cornerRadius: 14, style: .continuous).stroke(p.separator, lineWidth: 1))
    }
}

public extension View {
    func fieldStyle() -> some View { modifier(FieldStyle()) }
}
