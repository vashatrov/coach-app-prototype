import SwiftUI
#if canImport(UIKit)
import UIKit
#elseif canImport(AppKit)
import AppKit
#endif

/// Плашка «Нет связи» поверх данных из кэша.
public struct OfflineBanner: View {
    @Environment(\.palette) private var p
    let text: String
    public init(_ text: String) { self.text = text }
    public var body: some View {
        HStack(spacing: 8) {
            Image(systemName: "wifi.exclamationmark")
            Text(text).lineLimit(2)
            Spacer(minLength: 0)
        }
        .font(.footnote)
        .foregroundStyle(p.warning)
        .padding(12)
        .background(p.warning.opacity(0.12), in: RoundedRectangle(cornerRadius: 12, style: .continuous))
    }
}

/// Маленькая метка статуса: «ждёт ответа», «онлайн».
public struct Tag: View {
    @Environment(\.palette) private var p
    let text: String
    let color: Color?
    public init(_ text: String, color: Color? = nil) {
        self.text = text
        self.color = color
    }
    public var body: some View {
        let c = color ?? p.secondary
        Text(text)
            .font(.caption.weight(.medium))
            .foregroundStyle(c)
            .padding(.horizontal, 8)
            .padding(.vertical, 3)
            .background(c.opacity(0.12), in: Capsule())
    }
}

// MARK: - Модификаторы, которые есть только на iOS
// Пакет собирается и под macOS (для `swift test`), поэтому iOS-only вызовы
// собраны здесь, за проверкой платформы.

public extension View {
    /// Заголовок навигации маленьким шрифтом по центру.
    @ViewBuilder func inlineNavigationTitle() -> some View {
        #if os(iOS)
        navigationBarTitleDisplayMode(.inline)
        #else
        self
        #endif
    }

    /// Скрыть верхнюю панель навигации.
    /// Под часами и вырезом камеры остаётся фон: текст при прокрутке туда не заезжает.
    @ViewBuilder func hiddenNavigationBar() -> some View {
        #if os(iOS)
        toolbar(.hidden, for: .navigationBar).modifier(StatusBarCover())
        #else
        self
        #endif
    }

    /// Без автозаглавных букв (почта, коды).
    @ViewBuilder func noAutocapitalization() -> some View {
        #if os(iOS)
        textInputAutocapitalization(.never)
        #else
        self
        #endif
    }

    /// Цифровая клавиатура.
    @ViewBuilder func numberKeyboard() -> some View {
        #if os(iOS)
        keyboardType(.numberPad)
        #else
        self
        #endif
    }

    /// Цвет фона верхней панели и панели вкладок.
    @ViewBuilder func barBackgrounds(nav: Color, tab: Color) -> some View {
        #if os(iOS)
        toolbarBackground(nav, for: .navigationBar)
            .toolbarBackground(tab, for: .tabBar)
        #else
        self
        #endif
    }
}

private struct StatusBarCover: ViewModifier {
    @Environment(\.palette) private var p
    func body(content: Content) -> some View {
        content.safeAreaInset(edge: .top, spacing: 0) {
            Color.clear.frame(height: 0).background(p.background, ignoresSafeAreaEdges: .top)
        }
    }
}

/// Буфер обмена.
public enum Clipboard {
    public static var string: String? {
        #if canImport(UIKit)
        UIPasteboard.general.string
        #elseif canImport(AppKit)
        NSPasteboard.general.string(forType: .string)
        #else
        nil
        #endif
    }

    public static func copy(_ text: String) {
        #if canImport(UIKit)
        UIPasteboard.general.string = text
        #elseif canImport(AppKit)
        NSPasteboard.general.clearContents()
        NSPasteboard.general.setString(text, forType: .string)
        #endif
    }
}
