import Foundation

/// Профиль нового кабинета: те же значения по умолчанию, что в веб-версии (`createSpace`).
public enum NewCabinet {
    public static let intakeQuestions = [
        "С каким запросом вы приходите? Что хотите изменить в своей жизни или работе?",
        "Как вы поймёте, что коучинг сработал? Какой результат хотите увидеть через 3 месяца?",
        "Что вы уже пробовали, чтобы с этим справиться?",
        "Что важно знать коучу о вас и удобном формате работы?",
    ]

    public static func profile(coachName: String, weekId: String = "i" + Codes.randomHex(bytes: 6)) -> JSONValue {
        let questions: [JSONValue] = intakeQuestions.enumerated().map { i, t in
            ["id": .string("q\(i + 1)"), "text": .string(t)]
        }
        return [
            "coachName": .string(coachName),
            "settings": [
                "duration": 60,
                "buffer": 0,
                "week": [["id": .string(weekId), "days": [0, 1, 2, 3, 4], "from": "10:00", "to": "20:00"]],
            ],
            "intake": ["on": true, "questions": .array(questions)],
            "prof": [:],
        ]
    }
}
