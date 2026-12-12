import SwiftUI
import Core
import DesignSystem

/// Цены списком: как их видит клиент и как коуч видит у себя.
public struct TariffsCard: View {
    @Environment(\.palette) private var p
    let tariffs: [Tariff]
    public init(_ tariffs: [Tariff]) { self.tariffs = tariffs }
    public var body: some View {
        RowsCard(tariffs) { ValueRow($0.title, subtitle: $0.subtitle, value: Fmt.rub($0.price)) }
    }
}

/// Абзац в карточке с подписью сверху. С автором карточка окрашена как его слова.
public struct TextSection: View {
    let title: String
    let text: String
    let author: Role?
    public init(_ title: String, _ text: String, by author: Role? = nil) {
        self.title = title
        self.text = text
        self.author = author
    }
    public var body: some View {
        SectionHeader(title)
        if let author {
            AuthorCard(author) { LongText(text) }
        } else {
            Card { Text(text).lineSpacing(3).textSelection(.enabled) }
        }
    }
}
