import SwiftUI
import Core
import DesignSystem

/// Прокручиваемый экран в стиле приложения: отступы, фон, обновление потягиванием.
public struct Screen<Content: View>: View {
    @Environment(Cabinet.self) private var cabinet
    let spacing: CGFloat
    let content: Content
    public init(spacing: CGFloat = 16, @ViewBuilder content: () -> Content) {
        self.spacing = spacing
        self.content = content()
    }
    public var body: some View {
        ScrollView {
            VStack(spacing: spacing) {
                if case .failed(let message) = cabinet.sync { OfflineBanner(message) }
                content
            }
            .padding(.horizontal, 20)
            .padding(.bottom, 28)
        }
        .refreshable { await cabinet.refresh() }
        .screenBackground()
    }
}

public extension View {
    /// Сообщения «Запись подтверждена» и ошибки сети внизу экрана.
    func notices() -> some View { modifier(NoticeModifier()) }
}

private struct NoticeModifier: ViewModifier {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p

    func body(content: Content) -> some View {
        content.overlay(alignment: .bottom) {
            if let n = cabinet.notice {
                HStack(spacing: 12) {
                    Image(systemName: n.isError ? "exclamationmark.triangle" : "checkmark")
                        .foregroundStyle(n.isError ? p.danger : p.success)
                    Text(n.text).font(.subheadline).foregroundStyle(p.text)
                    Spacer(minLength: 0)
                    if !n.undo.isEmpty {
                        Button(n.undoTitle) { cabinet.undo(n) }
                            .font(.subheadline.weight(.semibold))
                            .foregroundStyle(p.accent)
                    }
                }
                .padding(14)
                .background(p.card, in: RoundedRectangle(cornerRadius: 14, style: .continuous))
                .overlay(RoundedRectangle(cornerRadius: 14, style: .continuous).stroke(p.separator, lineWidth: 1))
                .shadow(color: .black.opacity(0.12), radius: 12, y: 4)
                .padding(.horizontal, 16)
                .padding(.bottom, 64)
                .transition(.move(edge: .bottom).combined(with: .opacity))
                .task(id: n.id) {
                    try? await Task.sleep(for: .seconds(n.isError || !n.undo.isEmpty ? 5 : 3))
                    if !Task.isCancelled, cabinet.notice?.id == n.id { cabinet.notice = nil }
                }
            }
        }
        .animation(.easeOut(duration: 0.2), value: cabinet.notice)
        .overlay {
            if let c = cabinet.celebration {
                CelebrationView(title: c.title, text: c.text) { if cabinet.celebration?.id == c.id { cabinet.celebration = nil } }
                    .id(c.id)
                    .transition(.scale(scale: 0.9).combined(with: .opacity))
            }
        }
        .animation(.spring(duration: 0.35), value: cabinet.celebration)
        .sensoryFeedback(.success, trigger: cabinet.celebration) { _, new in new != nil }
    }
}

/// Плитки «Статистика»: сессии, часы, цели, задания.
public struct StatsGrid: View {
    let stats: Rules.Stats
    public init(_ stats: Rules.Stats) { self.stats = stats }
    public var body: some View {
        StatTiles([.init("\(stats.sessions)", "Сессий проведено"), .init(Fmt.hours(stats.minutes), "Часов сессий"),
                   .init("\(stats.goalsDone) из \(stats.goals)", "Больших целей достигнуто"),
                   .init("\(stats.tasksDone) из \(stats.tasks)", "Заданий выполнено")])
    }
}

/// Числа с подписями по две в ряд.
public struct StatTiles: View {
    @Environment(\.palette) private var p
    public struct Tile: Identifiable {
        let value: String
        public let id: String
        public init(_ value: String, _ label: String) {
            self.value = value
            id = label
        }
    }
    let tiles: [Tile]
    public init(_ tiles: [Tile]) { self.tiles = tiles }

    public var body: some View {
        LazyVGrid(columns: [GridItem(.flexible(), spacing: 12), GridItem(.flexible())], spacing: 12) {
            ForEach(tiles) { t in
                Card {
                    VStack(alignment: .leading, spacing: 4) {
                        Text(t.value).font(.system(.title2, design: .serif, weight: .semibold)).lineLimit(1).minimumScaleFactor(0.6)
                        Text(t.id).font(.footnote).foregroundStyle(p.secondary).lineLimit(2, reservesSpace: true).minimumScaleFactor(0.8)
                    }
                }
            }
        }
    }
}

/// «Осталось 3 из 5 · оплачен».
public struct PackageRow: View {
    @Environment(\.palette) private var p
    let package: SessionPackage
    let left: Int
    let showsPrice: Bool

    public init(_ package: SessionPackage, left: Int, showsPrice: Bool = false) {
        self.package = package
        self.left = left
        self.showsPrice = showsPrice
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack(alignment: .firstTextBaseline) {
                Text(package.title)
                Spacer(minLength: 8)
                Tag(package.paid ? "Оплачен" : "Не оплачен", color: package.paid ? p.success : p.warning)
            }
            Text((left > 0 ? "Осталось \(left) из \(package.count)"
                  : "Все \(package.count) \(Fmt.plural(package.count, "сессия", "сессии", "сессий")) прошли")
                 + (showsPrice && package.price > 0 ? " · \(Fmt.rub(package.price))" : ""))
                .font(.subheadline)
                .foregroundStyle(p.secondary)
            ThinProgress(package.count > 0 ? Double(package.count - left) / Double(package.count) : 0)
        }
        .padding(.vertical, 8)
    }
}

/// Строка события ленты.
public struct EventRow: View {
    @Environment(\.palette) private var p
    let event: FeedEvent
    let client: Client?
    let isNew: Bool
    private var name: String { client?.name ?? "Клиент" }

    public init(_ event: FeedEvent, from client: Client?, isNew: Bool) {
        self.event = event
        self.client = client
        self.isNew = isNew
    }

    public var body: some View {
        HStack(alignment: .top, spacing: 12) {
            PersonAvatar(name, photo: client?.photo ?? "", size: 36)
            VStack(alignment: .leading, spacing: 2) {
                HStack(alignment: .firstTextBaseline) {
                    Text(name).font(.subheadline.weight(.semibold)).lineLimit(1)
                    Spacer(minLength: 8)
                    if isNew { Circle().fill(p.accent).frame(width: 7, height: 7).accessibilityLabel("Новое") }
                    Text(Fmt.stamp(event.at)).font(.caption).foregroundStyle(p.secondary)
                }
                Text(event.text).font(.subheadline).foregroundStyle(p.secondary).multilineTextAlignment(.leading)
            }
        }
        .padding(.vertical, 10)
        .contentShape(Rectangle())
    }
}

/// Ссылка с кнопкой копирования: приглашение клиента или вход коуча.
public struct LinkCard: View {
    @Environment(\.palette) private var p
    let link: String
    let shares: Bool
    @State private var copied = false
    public init(_ link: String, shares: Bool = false) {
        self.link = link
        self.shares = shares
    }
    public var body: some View {
        VStack(spacing: 14) {
            Card {
                Text(link).font(.footnote.monospaced()).foregroundStyle(p.secondary).textSelection(.enabled)
            }
            Button(copied ? "Скопировано" : "Скопировать") {
                Clipboard.copy(link)
                copied = true
            }
            .buttonStyle(.primary)
            if let url = URL(string: link), shares {
                ShareLink(item: url) { Label("Поделиться", systemImage: "square.and.arrow.up") }.buttonStyle(.secondary)
            }
        }
    }
}
