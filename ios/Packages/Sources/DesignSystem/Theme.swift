import SwiftUI
import Observation

public extension Color {
    init(hex: UInt32, alpha: Double = 1) {
        self.init(.sRGB,
                  red: Double((hex >> 16) & 0xFF) / 255,
                  green: Double((hex >> 8) & 0xFF) / 255,
                  blue: Double(hex & 0xFF) / 255,
                  opacity: alpha)
    }
}

/// Набор цветов одной темы. Экраны берут цвета только отсюда.
public struct Palette: Equatable, Sendable {
    public let name: String
    public let isDark: Bool
    public let background: Color
    public let card: Color
    public let text: Color
    public let secondary: Color
    public let tertiary: Color
    public let separator: Color
    public let fill: Color
    public let accent: Color
    public let onAccent: Color
    public let danger: Color
    public let success: Color
    public let warning: Color
    /// Цвет автора: что написал коуч и что написал клиент (пакет 14).
    public let coach: Color
    public let client: Color
    /// Три цвета для образца темы в профиле.
    public let swatch: [Color]

    public var accentSoft: Color { accent.opacity(isDark ? 0.22 : 0.12) }

    init(name: String, dark: Bool, bg: UInt32, card: UInt32, text: UInt32, accent: UInt32,
         onAccent: UInt32, danger: UInt32, success: UInt32, warning: UInt32, coach: UInt32, client: UInt32) {
        self.name = name
        self.isDark = dark
        self.background = Color(hex: bg)
        self.card = Color(hex: card)
        self.text = Color(hex: text)
        self.secondary = Color(hex: text, alpha: dark ? 0.62 : 0.58)
        self.tertiary = Color(hex: text, alpha: dark ? 0.36 : 0.32)
        self.separator = Color(hex: text, alpha: dark ? 0.14 : 0.10)
        self.fill = Color(hex: text, alpha: dark ? 0.10 : 0.05)
        self.accent = Color(hex: accent)
        self.onAccent = Color(hex: onAccent)
        self.danger = Color(hex: danger)
        self.success = Color(hex: success)
        self.warning = Color(hex: warning)
        self.coach = Color(hex: coach)
        self.client = Color(hex: client)
        self.swatch = [Color(hex: bg), Color(hex: card), Color(hex: accent)]
    }
}

public extension Palette {
    /// Лён: тёплый светлый, акцент тауп.
    static let linen = Palette(name: "Лён", dark: false, bg: 0xF5F2EC, card: 0xFFFFFF, text: 0x2B2824, accent: 0x8A7560,
                               onAccent: 0xFFFFFF, danger: 0xB5544A, success: 0x5F8A6B, warning: 0xB98A4A,
                               coach: 0x5F8A6B, client: 0x7A6F8E)
    /// Шалфей: светлый с зеленовато-серым.
    static let sage = Palette(name: "Шалфей", dark: false, bg: 0xF1F2EE, card: 0xFBFBF9, text: 0x262A26, accent: 0x6F7D6A,
                              onAccent: 0xFFFFFF, danger: 0xB5544A, success: 0x5F8A6B, warning: 0xB98A4A,
                              coach: 0x5F7F66, client: 0x7A6F8E)
    /// Туман: холодный светлый, акцент сланец.
    static let mist = Palette(name: "Туман", dark: false, bg: 0xEFF1F3, card: 0xFFFFFF, text: 0x22262B, accent: 0x5E6E7E,
                              onAccent: 0xFFFFFF, danger: 0xB5544A, success: 0x5F8A6B, warning: 0xB98A4A,
                              coach: 0x5F8A6B, client: 0x76708F)
    /// Графит: тёмный, акцент шампань.
    static let graphite = Palette(name: "Графит", dark: true, bg: 0x1C1C1E, card: 0x2A2A2C, text: 0xEDEBE7, accent: 0xC2B49A,
                                  onAccent: 0x1C1C1E, danger: 0xD27A70, success: 0x8DB89A, warning: 0xD6AE72,
                                  coach: 0x8DB89A, client: 0xA99CC0)
    /// Мокко: тёплый тёмный, акцент карамель.
    static let mocha = Palette(name: "Мокко", dark: true, bg: 0x221E1B, card: 0x2E2925, text: 0xEFE8E0, accent: 0xB08D6E,
                               onAccent: 0x221E1B, danger: 0xD27A70, success: 0x8DB89A, warning: 0xD6AE72,
                               coach: 0x9BB89A, client: 0xB3A2C2)
}

public enum ThemeChoice: String, CaseIterable, Identifiable, Sendable {
    case system, linen, sage, mist, graphite, mocha

    public var id: String { rawValue }

    public var title: String {
        switch self {
        case .system: return "Как в системе"
        case .linen: return Palette.linen.name
        case .sage: return Palette.sage.name
        case .mist: return Palette.mist.name
        case .graphite: return Palette.graphite.name
        case .mocha: return Palette.mocha.name
        }
    }

    public var subtitle: String {
        switch self {
        case .system: return "Днём Лён, ночью Графит"
        case .linen: return "Тёплый светлый"
        case .sage: return "Светлый, зеленовато-серый"
        case .mist: return "Холодный светлый"
        case .graphite: return "Тёмный, шампань"
        case .mocha: return "Тёплый тёмный"
        }
    }

    public func palette(for scheme: ColorScheme) -> Palette {
        switch self {
        case .system: return scheme == .dark ? .graphite : .linen
        case .linen: return .linen
        case .sage: return .sage
        case .mist: return .mist
        case .graphite: return .graphite
        case .mocha: return .mocha
        }
    }
}

/// Выбранная тема. Хранится на телефоне, у каждого пользователя своя.
@MainActor
@Observable
public final class ThemeStore {
    public private(set) var choice: ThemeChoice
    private let defaults: UserDefaults
    static let key = "coachapp.theme"

    public init(defaults: UserDefaults = .standard) {
        self.defaults = defaults
        self.choice = ThemeChoice(rawValue: defaults.string(forKey: Self.key) ?? "") ?? .linen
    }

    public func select(_ choice: ThemeChoice) {
        self.choice = choice
        defaults.set(choice.rawValue, forKey: Self.key)
    }

    public var preferredScheme: ColorScheme? {
        switch choice {
        case .system: return nil
        case .graphite, .mocha: return .dark
        default: return .light
        }
    }
}

private struct PaletteKey: EnvironmentKey {
    static let defaultValue: Palette = .linen
}

public extension EnvironmentValues {
    var palette: Palette {
        get { self[PaletteKey.self] }
        set { self[PaletteKey.self] = newValue }
    }
}

/// Корень приложения: раздаёт палитру всем экранам и переключает светлый/тёмный режим.
public struct ThemedRoot<Content: View>: View {
    @Environment(\.colorScheme) private var scheme
    private let store: ThemeStore
    private let content: Content

    public init(store: ThemeStore, @ViewBuilder content: () -> Content) {
        self.store = store
        self.content = content()
    }

    public var body: some View {
        let p = store.choice.palette(for: scheme)
        content
            .environment(\.palette, p)
            .tint(p.accent)
            .preferredColorScheme(store.preferredScheme)
            .animation(.easeInOut(duration: 0.25), value: store.choice)
    }
}
