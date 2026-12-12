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

/// Что появится позже: кнопка уже на месте, по нажатию говорим, в каком пакете.
public struct Stub: Identifiable, Hashable, Sendable {
    public var id: String { title }
    let title: String
    let package: String
    let icon: String

    public static let task = Stub(title: "Новое задание", package: "iOS-4", icon: "checklist")
    public static let goal = Stub(title: "Новая цель", package: "iOS-4", icon: "target")
    public static let mood = Stub(title: "Настроение дня", package: "iOS-5", icon: "face.smiling")
    public static let review = Stub(title: "Отзыв о коуче", package: "iOS-5", icon: "star")
    public static let intake = Stub(title: "Анкета знакомства", package: "iOS-5", icon: "square.and.pencil")
}

public extension View {
    func stubSheet(_ stub: Binding<Stub?>) -> some View {
        sheet(item: stub) { s in
            StubView(stub: s).presentationDetents([.height(260)]).presentationDragIndicator(.visible)
        }
    }
    /// Сообщения «Запись подтверждена» и ошибки сети внизу экрана.
    func notices() -> some View { modifier(NoticeModifier()) }
}

private struct StubView: View {
    @Environment(\.palette) private var p
    let stub: Stub
    var body: some View {
        EmptyState(icon: stub.icon, title: stub.title, text: "Появится в пакете \(stub.package)")
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            .background(p.background.ignoresSafeArea())
    }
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
                        Button("Отменить") { cabinet.undo(n) }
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
    }
}

/// Задание. В этом пакете только просмотр, отмечать можно будет в iOS-4.
public struct TaskRow: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    let task: TaskItem
    let showsSession: Bool

    public init(_ task: TaskItem, showsSession: Bool = false) {
        self.task = task
        self.showsSession = showsSession
    }

    private var details: String {
        var parts: [String] = []
        if showsSession { parts.append(cabinet.rules.sessionLabel(task.sessionId)) }
        let photos = cabinet.snapshot.photos.filter { $0.taskId == task.id }.count
        if photos > 0 { parts.append("\(photos) фото") }
        if cabinet.account.role == .coach {
            if !task.comment.isEmpty { parts.append("«\(task.comment)»") }
            if !task.coachComment.isEmpty { parts.append("есть ваш комментарий") }
        } else {
            if !task.comment.isEmpty { parts.append("есть комментарий") }
            if !task.coachComment.isEmpty { parts.append("коуч ответил") }
            if task.done && task.doneBy == "coach" { parts.append("отметил коуч") }
        }
        if task.done && !task.reactions.isEmpty { parts.append(task.reactions.joined()) }
        return Fmt.capitalized(parts.joined(separator: " · "))
    }

    public var body: some View {
        let fromClient = task.createdBy == .client
        HStack(alignment: .top, spacing: 12) {
            Image(systemName: task.done ? "checkmark.circle.fill" : "circle")
                .font(.title3)
                .foregroundStyle(task.done ? p.accent : p.tertiary)
                .accessibilityLabel(task.done ? "Выполнено" : "Не выполнено")
            VStack(alignment: .leading, spacing: 4) {
                Text(task.title).foregroundStyle(task.done ? p.secondary : p.text)
                HStack(spacing: 6) {
                    Text(fromClient ? "от клиента" : "от коуча").foregroundStyle(fromClient ? p.client : p.coach)
                    if let d = cabinet.rules.deadline(task.deadline, done: task.done) {
                        Text("· " + d.text).foregroundStyle(d.overdue ? p.danger : p.secondary)
                    }
                }
                .font(.footnote.weight(.medium))
                if let g = cabinet.snapshot.goal(task.goalId) {
                    Text("Цель: \(g.title)").font(.footnote).foregroundStyle(p.secondary)
                }
                if !details.isEmpty { Text(details).font(.footnote).foregroundStyle(p.secondary) }
                if !task.steps.isEmpty {
                    HStack(spacing: 8) {
                        ThinProgress(Double(task.stepsDone) / Double(task.steps.count))
                        Text("\(task.stepsDone) из \(task.steps.count)").font(.caption).foregroundStyle(p.secondary)
                    }
                }
            }
            Spacer(minLength: 0)
        }
        .padding(.vertical, 10)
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
    let name: String
    let isNew: Bool

    public init(_ event: FeedEvent, name: String, isNew: Bool) {
        self.event = event
        self.name = name
        self.isNew = isNew
    }

    public var body: some View {
        HStack(alignment: .top, spacing: 12) {
            AvatarView(initials: Fmt.initials(name), size: 36)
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
