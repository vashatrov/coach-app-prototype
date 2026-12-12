import SwiftUI

/// Спокойные цвета праздника: из палитры темы, без кислотных.
private func festive(_ p: Palette) -> [Color] { [p.accent, p.success, p.warning, p.client, p.coach, p.accent.opacity(0.55)] }

/// Искры вокруг галочки. Играют один раз при появлении.
public struct SparkBurst: View {
    @Environment(\.palette) private var p
    @Environment(\.accessibilityReduceMotion) private var still
    @State private var start = Date()
    private static let duration = 0.75

    public init() {}

    public var body: some View {
        if !still {
            let colors = festive(p)
            TimelineView(.animation) { timeline in
                Canvas { context, size in
                    let k = timeline.date.timeIntervalSince(start) / Self.duration
                    guard k >= 0, k < 1 else { return }
                    let eased = 1 - pow(1 - k, 3)
                    for i in 0..<12 {
                        let angle = Double(i) / 12 * 2 * .pi
                        let distance = 10 + eased * (i.isMultiple(of: 2) ? 26 : 18)
                        let r = 3 * (1 - k * 0.6)
                        let dot = CGRect(x: size.width / 2 + cos(angle) * distance - r, y: size.height / 2 + sin(angle) * distance - r,
                                         width: r * 2, height: r * 2)
                        context.fill(Path(ellipseIn: dot), with: .color(colors[i % colors.count].opacity(1 - k * k)))
                    }
                }
            }
            .frame(width: 84, height: 84)
            .allowsHitTesting(false)
            .accessibilityHidden(true)
        }
    }
}

/// Карточка поздравления и конфетти поверх экрана. Сама уходит через 3,5 секунды, по нажатию раньше.
public struct CelebrationView: View {
    @Environment(\.palette) private var p
    @Environment(\.accessibilityReduceMotion) private var still
    let title: String
    let text: String
    let onClose: () -> Void

    public init(title: String, text: String, onClose: @escaping () -> Void) {
        self.title = title
        self.text = text
        self.onClose = onClose
    }

    public var body: some View {
        ZStack {
            if !still { Confetti(colors: festive(p)).ignoresSafeArea().allowsHitTesting(false) }
            VStack(spacing: 10) {
                Text("🎉").font(.system(size: 40))
                Text(title).font(.cardTitle).foregroundStyle(p.text)
                Text(text).font(.subheadline).foregroundStyle(p.secondary)
            }
            .multilineTextAlignment(.center)
            .padding(24)
            .frame(maxWidth: 300)
            .background(p.card, in: RoundedRectangle(cornerRadius: 22, style: .continuous))
            .overlay(RoundedRectangle(cornerRadius: 22, style: .continuous).stroke(p.separator, lineWidth: 1))
            .shadow(color: .black.opacity(0.14), radius: 24, y: 8)
            .contentShape(Rectangle())
            .onTapGesture(perform: onClose)
            .accessibilityElement(children: .combine)
            .accessibilityAddTraits(.isButton)
        }
        .task {
            try? await Task.sleep(for: .seconds(3.5))
            if !Task.isCancelled { onClose() }
        }
    }
}

private struct Confetti: View {
    let colors: [Color]
    @State private var start = Date()
    @State private var pieces: [Piece] = (0..<70).map { _ in Piece() }

    private struct Piece {
        let x = Double.random(in: 0...1)
        let drift = Double.random(in: -50...50)
        let duration = Double.random(in: 1.9...3.2)
        let delay = Double.random(in: 0...0.5)
        let spin = Double.random(in: -6...6)
        let round = Int.random(in: 0..<3) == 0
        let color = Int.random(in: 0..<6)
    }

    var body: some View {
        TimelineView(.animation) { timeline in
            Canvas { context, size in
                let t = timeline.date.timeIntervalSince(start)
                for piece in pieces {
                    let k = (t - piece.delay) / piece.duration
                    guard k > 0, k < 1 else { continue }
                    var c = context
                    c.opacity = k > 0.75 ? (1 - k) * 4 : 1
                    c.translateBy(x: piece.x * size.width + piece.drift * k, y: -20 + (size.height + 40) * k * (0.6 + 0.4 * k))
                    c.rotate(by: .radians(piece.spin * k * 2))
                    let r = piece.round ? CGRect(x: -3.5, y: -3.5, width: 7, height: 7) : CGRect(x: -3, y: -5.5, width: 6, height: 11)
                    c.fill(piece.round ? Path(ellipseIn: r) : Path(roundedRect: r, cornerRadius: 1.5), with: .color(colors[piece.color]))
                }
            }
        }
    }
}
