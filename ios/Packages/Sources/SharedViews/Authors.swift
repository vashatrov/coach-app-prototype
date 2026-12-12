import SwiftUI
import Core
import DesignSystem

// Кто что написал: своё поле с полоской своего цвета, слова другой стороны на цветном фоне с подписью.

public extension Palette {
    func color(of role: Role) -> Color { role == .coach ? coach : client }
}

/// Полоска слева у своего поля.
private struct AuthorStripe: ViewModifier {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    let shown: Bool
    func body(content: Content) -> some View {
        content.overlay(alignment: .leading) {
            if shown {
                Capsule().fill(p.color(of: cabinet.account.role)).frame(width: 3).padding(.vertical, 12).padding(.leading, 5)
                    .accessibilityHidden(true)
            }
        }
    }
}

public extension View {
    func authorStripe(_ shown: Bool = true) -> some View { modifier(AuthorStripe(shown: shown)) }
}

/// Карточка с чьими-то словами. Чужие: цветной фон и подпись «от коуча». Свои: полоска.
public struct AuthorCard<Content: View>: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    let author: Role
    let content: Content
    public init(_ author: Role, @ViewBuilder content: () -> Content) {
        self.author = author
        self.content = content()
    }
    public var body: some View {
        if author == cabinet.account.role {
            Card { content }.authorStripe()
        } else {
            VStack(alignment: .leading, spacing: 8) {
                Text(author == .coach ? "от коуча" : "от клиента")
                    .font(.caption.weight(.semibold)).foregroundStyle(p.color(of: author))
                content
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(16)
            .background(p.color(of: author).opacity(0.13), in: shape)
            .background(p.card, in: shape)
        }
    }
    private var shape: RoundedRectangle { RoundedRectangle(cornerRadius: 18, style: .continuous) }
}

/// Длинный текст: сначала 8 строк и «Показать всё».
public struct LongText: View {
    @Environment(\.palette) private var p
    let text: String
    @State private var isOpen = false
    @State private var isCut = false
    public init(_ text: String) { self.text = text }

    public var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            label.lineLimit(isOpen ? nil : 8)
                .textSelection(.enabled)
                .background {
                    if !isOpen {
                        // Целиком не помещается в 8 строк, значит показываем кнопку.
                        ViewThatFits(in: .vertical) {
                            label.hidden().onAppear { isCut = false }
                            Color.clear.onAppear { isCut = true }
                        }
                        .accessibilityHidden(true)
                    }
                }
            if isCut || isOpen {
                Button(isOpen ? "Свернуть" : "Показать всё") { isOpen.toggle() }
                    .font(.subheadline.weight(.medium)).foregroundStyle(p.accent).frame(minHeight: 32)
                    .buttonStyle(.plain)
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }
    private var label: some View { Text(text).lineSpacing(3).fixedSize(horizontal: false, vertical: isOpen) }
}

/// Реакции на слова другой стороны: поставить, убрать, выбрать ещё.
public struct ReactionPicker: View {
    @Environment(\.palette) private var p
    let list: [String]
    let onTap: (String) -> Void
    @State private var isOpen = false
    public init(_ list: [String], onTap: @escaping (String) -> Void) {
        self.list = list
        self.onTap = onTap
    }
    public var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            HStack(spacing: 6) {
                ForEach(list, id: \.self) { e in
                    chip { Text(e) } action: { onTap(e) }.accessibilityLabel("Убрать реакцию \(e)")
                }
                chip {
                    Image(systemName: isOpen ? "xmark" : "face.smiling").foregroundStyle(p.secondary)
                    if list.isEmpty && !isOpen { Text("Реакция").font(.footnote).foregroundStyle(p.secondary) }
                } action: { isOpen.toggle() }
                .accessibilityLabel(isOpen ? "Закрыть выбор реакции" : "Поставить реакцию")
            }
            if isOpen {
                HStack(spacing: 2) {
                    ForEach(Note.reactionChoices, id: \.self) { e in
                        Button {
                            onTap(e)
                            isOpen = false
                        } label: {
                            Text(e).font(.title3).frame(maxWidth: .infinity, minHeight: 44)
                                .background(list.contains(e) ? p.accentSoft : .clear, in: RoundedRectangle(cornerRadius: 12, style: .continuous))
                                .contentShape(Rectangle())
                        }
                        .buttonStyle(.plain)
                    }
                }
            }
        }
        .sensoryFeedback(.selection, trigger: list)
    }
    private func chip<C: View>(@ViewBuilder _ content: () -> C, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            HStack(spacing: 5) { content() }
                .padding(.horizontal, 11).frame(minHeight: 34)
                .background(p.card, in: Capsule())
                .overlay(Capsule().stroke(p.separator, lineWidth: 1))
                .contentShape(Capsule())
        }
        .buttonStyle(.plain)
    }
}

/// Реакция, которую поставила другая сторона.
public struct ReactionLine: View {
    @Environment(\.palette) private var p
    let list: [String]
    let who: String
    public init(_ list: [String], from who: String) {
        self.list = list
        self.who = who
    }
    public var body: some View {
        if !list.isEmpty {
            HStack(spacing: 6) {
                Text(list.joined(separator: " "))
                Text(who).font(.footnote).foregroundStyle(p.secondary)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(.horizontal, 4)
            .accessibilityElement(children: .combine)
        }
    }
}

/// «Новое»: другая сторона что-то поменяла, а вы ещё не открывали.
public struct NewTag: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    let id: String
    public init(id: String) { self.id = id }
    public var body: some View {
        if cabinet.isNew(id) { Tag("Новое", color: p.accent) }
    }
}

/// Отправлена ли заметка, и кнопки «Поделиться», «Отправить изменения», «Отозвать».
public struct ShareBlock: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    let note: Note?
    let isEdited: Bool
    let isEmpty: Bool
    let onShare: () -> Void
    @State private var revoking = false

    public init(_ note: Note?, isEdited: Bool, isEmpty: Bool, onShare: @escaping () -> Void) {
        self.note = note
        self.isEdited = isEdited
        self.isEmpty = isEmpty
        self.onShare = onShare
    }

    public var body: some View {
        let coach = cabinet.account.role == .coach
        let who = coach ? "Клиент" : "Коуч"
        VStack(spacing: 10) {
            if let at = note?.sentAt {
                Hint("Отправлено \(coach ? "клиенту" : "коучу"), \(Fmt.stamp(at))", color: p.success)
                if isEdited { Hint("Есть правки. \(who) видит прошлую версию, пока вы их не отправите", color: p.warning) }
                ReactionLine(note?.reactions ?? [], from: who)
            } else {
                Hint(isEmpty ? "Напишите заметку и поделитесь ей" : "\(who) не увидит заметку, пока вы не поделитесь")
            }
            HStack(spacing: 8) {
                if note?.isShared == true {
                    Button("Отозвать") { revoking = true }.buttonStyle(.mini)
                        .confirmationDialog("Отозвать заметку?", isPresented: $revoking, titleVisibility: .visible) {
                            Button("Отозвать", role: .destructive) { if let note { cabinet.revoke(note: note.id) } }
                            Button("Не отзывать", role: .cancel) {}
                        } message: {
                            Text("\(who) больше не увидит эту заметку. Если её уже прочитали, этого не отменить. Текст останется у вас.")
                        }
                }
                if note?.isShared != true || isEdited {
                    Button(note?.isShared == true ? "Отправить изменения" : "Поделиться с \(coach ? "клиентом" : "коучем")", action: onShare)
                        .buttonStyle(.miniPrimary)
                        .disabled(isEmpty)
                        .opacity(isEmpty ? 0.5 : 1)
                }
            }
        }
    }
}
