import SwiftUI
import Core
import DesignSystem
import SharedViews

/// Анкета знакомства у клиента.
struct IntakeScreen: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    @Environment(\.dismiss) private var dismiss
    @State private var answers: [String: String] = [:]

    var body: some View {
        let intake = cabinet.me.flatMap { cabinet.snapshot.intake(of: $0.id) }
        let questions = cabinet.snapshot.profile.questions
        let empty = questions.allSatisfy { (answers[$0.id] ?? "").trimmingCharacters(in: .whitespacesAndNewlines).isEmpty }
        Screen {
            if questions.isEmpty {
                Card { EmptyState(icon: "square.and.pencil", title: "Вопросов нет", text: "Коуч пока не добавил вопросы") }
            } else {
                Text("Коуч прочитает ответы до первой сессии. Пишите как есть, коротко или подробно.")
                    .font(.subheadline).foregroundStyle(p.secondary)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(.top, 8)
                ForEach(Array(questions.enumerated()), id: \.element.id) { i, q in
                    Text("\(i + 1). \(q.text)").fontWeight(.medium)
                        .fixedSize(horizontal: false, vertical: true)
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .padding(.top, 8)
                    AutoSaveField("Ваш ответ", text: Binding(get: { answers[q.id] ?? "" }, set: { answers[q.id] = $0 }),
                                  saved: intake?.answers[q.id] ?? "", limit: cabinet.rules.answerLimit, lines: 2) {
                        cabinet.saveAnswers([q.id: $0])
                    }
                }
                Button(intake?.sent == true ? "Сохранить" : "Отправить коучу") {
                    cabinet.saveAnswers(answers, send: true)
                    dismiss()
                }
                .buttonStyle(.primary)
                .disabled(empty)
                .padding(.top, 8)
                Hint(intake?.sent == true ? "Анкета отправлена. Если что-то поменяется, исправьте: коуч увидит новые ответы."
                     : "Черновик сохраняется сам, коуч увидит ответы после отправки")
            }
        }
        .scrollDismissesKeyboard(.interactively)
        .navigationTitle("Анкета знакомства")
        .inlineNavigationTitle()
    }
}

/// Ответы клиента в «Данных о клиенте».
public struct IntakeAnswers: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    let clientId: String
    public init(clientId: String) { self.clientId = clientId }

    public var body: some View {
        let profile = cabinet.snapshot.profile
        let answers = cabinet.snapshot.intake(of: clientId).flatMap { $0.sent ? $0.answers : nil }
        if answers != nil || (profile.intakeOn && !profile.questions.isEmpty) {
            SectionHeader("Анкета знакомства")
            if let answers {
                AuthorCard(.client) {
                    VStack(alignment: .leading, spacing: 14) {
                        ForEach(profile.questions) { q in
                            VStack(alignment: .leading, spacing: 4) {
                                Text(q.text).font(.subheadline).foregroundStyle(p.secondary)
                                if let a = answers[q.id], !a.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty { LongText(a) } else {
                                    Text("Без ответа").foregroundStyle(p.tertiary)
                                }
                            }
                        }
                    }
                }
            } else {
                Card { Text("Клиент ещё не заполнил анкету").foregroundStyle(p.secondary) }
                Hint("Анкета появится у клиента сама. Вопросы меняются в профиле.")
            }
        }
    }
}
