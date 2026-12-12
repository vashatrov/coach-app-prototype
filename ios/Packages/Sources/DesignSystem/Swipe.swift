import SwiftUI
import Observation

/// Кнопка, которая появляется, если смахнуть строку влево.
public struct SwipeAction: Identifiable {
    public let id: String
    let icon: String
    let destructive: Bool
    let run: () -> Void
    public init(_ title: String, icon: String, destructive: Bool = false, run: @escaping () -> Void) {
        id = title
        self.icon = icon
        self.destructive = destructive
        self.run = run
    }
}

/// Открыта всегда одна строка: смахнули другую, и прежняя закрылась.
@MainActor
@Observable
private final class OpenRow {
    static let shared = OpenRow()
    var id: UUID?
}

public extension View {
    /// Действия по смахиванию влево. Пока строку не смахнули, кнопок не видно. Пустой список: строка обычная.
    func swipeActions(_ actions: [SwipeAction]) -> some View { modifier(SwipeModifier(actions: actions)) }
}

/// Строка лежит в горизонтальной прокрутке, кнопки за её правым краем: система сама отличает
/// смахивание от нажатия и от прокрутки экрана.
private struct SwipeModifier: ViewModifier {
    @Environment(\.palette) private var p
    let actions: [SwipeAction]
    private let rowId = 0
    @State private var id = UUID()
    @State private var isOpen = false
    /// Растёт, когда строку просят закрыться.
    @State private var closing = 0

    @ViewBuilder func body(content: Content) -> some View {
        if actions.isEmpty { content } else { scroll(content) }
    }

    private func scroll(_ content: Content) -> some View {
        ScrollViewReader { proxy in
            ScrollView(.horizontal) {
                HStack(spacing: 0) {
                    content
                        .containerRelativeFrame(.horizontal)
                        .overlay {
                            // Нажатие на сдвинутую строку прячет кнопки, а не открывает экран.
                            if isOpen { Color.clear.contentShape(Rectangle()).onTapGesture { closing += 1 } }
                        }
                        .id(rowId)
                    buttons
                }
                .scrollTargetLayout()
                .onGeometryChange(for: Bool.self) { $0.frame(in: .scrollView(axis: .horizontal)).minX < -30 } action: { open in
                    isOpen = open
                    if open { OpenRow.shared.id = id }
                }
            }
            .scrollIndicators(.hidden)
            .scrollTargetBehavior(.viewAligned)
            .onChange(of: closing) { withAnimation(.easeOut(duration: 0.2)) { proxy.scrollTo(rowId, anchor: .leading) } }
            .onChange(of: OpenRow.shared.id) { if OpenRow.shared.id != id, isOpen { closing += 1 } }
            .onDisappear { if isOpen { closing += 1 } }
            .accessibilityActions {
                ForEach(actions) { a in Button(a.id, action: a.run) }
            }
        }
    }

    private var buttons: some View {
        HStack(spacing: 6) {
            ForEach(actions) { a in
                Button {
                    closing += 1
                    a.run()
                } label: {
                    VStack(spacing: 4) {
                        Image(systemName: a.icon).font(.body)
                        Text(a.id).font(.caption2.weight(.medium)).lineLimit(1).minimumScaleFactor(0.7)
                    }
                    .foregroundStyle(a.destructive ? p.danger : p.accent)
                    .frame(width: 78)
                    .frame(maxHeight: .infinity)
                    .background((a.destructive ? p.danger : p.accent).opacity(p.isDark ? 0.22 : 0.12), in: RoundedRectangle(cornerRadius: 12, style: .continuous))
                    .contentShape(Rectangle())
                }
                .buttonStyle(.plain)
            }
        }
        .padding(.leading, 10)
        .padding(.vertical, 4)
        .dynamicTypeSize(...DynamicTypeSize.xxLarge)
        .accessibilityHidden(true)
    }
}
