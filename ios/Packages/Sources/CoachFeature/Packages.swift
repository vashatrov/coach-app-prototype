import SwiftUI
import Core
import DesignSystem
import SharedViews

/// «Пакет сессий»: из своих вариантов стоимости или с нуля.
struct NewPackageSheet: View {
    @Environment(Cabinet.self) private var cabinet
    @Environment(\.palette) private var p
    @Environment(\.dismiss) private var dismiss
    let client: Client
    @State private var chosen: String?
    @State private var count = 5
    @State private var price = ""
    @State private var start = DayKey.of(Date())
    @State private var paid = true
    @State private var loaded = false

    private var variants: [Tariff] { cabinet.snapshot.profile.tariffs.filter { $0.count > 1 } }

    var body: some View {
        FormSheet("Пакет сессий", button: "Добавить", action: save) {
            if !variants.isEmpty {
                SectionHeader("Вариант")
                ForEach(variants) { t in
                    Button { choose(t) } label: { ValueRow(t.title, subtitle: t.subtitle, value: Fmt.rub(t.price)).padding(.horizontal, 14) }
                        .buttonStyle(VariantStyle(selected: chosen == t.id))
                        .accessibilityAddTraits(chosen == t.id ? .isSelected : [])
                }
                Button { chosen = nil } label: { ValueRow("Свой пакет").padding(.horizontal, 14) }
                    .buttonStyle(VariantStyle(selected: chosen == nil))
                    .accessibilityAddTraits(chosen == nil ? .isSelected : [])
            }
            Card(padding: 14) {
                VStack(spacing: 0) {
                    FieldRow("Сессий") {
                        Picker("Сессий", selection: $count) { ForEach(SessionPackage.counts, id: \.self) { Text("\($0)").tag($0) } }
                            .labelsHidden().tint(p.accent)
                    }
                    RowDivider()
                    MoneyField($price, example: "22000")
                    RowDivider()
                    DayField("Считать с", $start)
                    RowDivider()
                    Toggle("Уже оплачен", isOn: $paid).tint(p.accent).frame(minHeight: 46)
                }
            }
            Hint("С пакета списываются проведённые сессии начиная с этой даты, по порядку. Если пакет купили раньше, поставьте дату первой сессии из него.")
        }
        .onAppear {
            if !loaded, let first = variants.first { choose(first) }
            loaded = true
        }
    }

    private func choose(_ t: Tariff) {
        chosen = t.id
        count = min(max(t.count, SessionPackage.counts.lowerBound), SessionPackage.counts.upperBound)
        price = String(Int(t.price.rounded()))
    }

    private func save() {
        // Клиента могли поменять, пока форма открыта.
        let c = cabinet.snapshot.client(client.id) ?? client
        let t = variants.first { $0.id == chosen }
        let k = SessionPackage(name: t?.count == count ? t?.name ?? "" : "", count: count, duration: t?.duration ?? cabinet.snapshot.profile.duration,
                               price: MoneyField.value(price), start: start, paid: paid)
        cabinet.perform(Action.add(k, to: c), notice: "Пакет добавлен", undo: c.change)
        dismiss()
    }
}

private struct VariantStyle: ButtonStyle {
    @Environment(\.palette) private var p
    let selected: Bool
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .background(p.card, in: RoundedRectangle(cornerRadius: 14, style: .continuous))
            .overlay(RoundedRectangle(cornerRadius: 14, style: .continuous).stroke(selected ? p.accent : p.separator, lineWidth: selected ? 2 : 1))
            .opacity(configuration.isPressed ? 0.7 : 1)
    }
}

/// «Статистика»: итоги за всё время и по каждому клиенту.
struct StatsView: View {
    @Environment(Cabinet.self) private var cabinet

    var body: some View {
        let rules = cabinet.rules, t = rules.totals()
        let archived = cabinet.snapshot.archivedClients.count
        Screen {
            SectionHeader("Сессии")
            StatTiles([.init("\(t.sessions)", "Проведено"), .init(Fmt.hours(t.minutes), "Часов"), .init("\(t.noShows)", "Неявок"),
                       .init("\(cabinet.snapshot.activeClients.count)", archived > 0 ? "Клиентов, ещё \(archived) в архиве" : "Клиентов")])
            Hint("За всё время, включая клиентов в архиве. Неявки в проведённые не входят.")
            SectionHeader("Задания")
            StatTiles([.init("\(t.given)", "Выдано вами"), .init("\(t.givenDone) из \(t.given)", "Выполнили клиенты"),
                       .init("\(t.own)", "Клиенты поставили себе сами"), .init("\(t.reactions)", "Ваши реакции на выполненные")])
            SectionHeader("Большие цели")
            StatTiles([.init("\(t.goals)", "Поставлено"), .init("\(t.goalsDone)", "Достигнуто")])
            if !cabinet.snapshot.clients.isEmpty {
                SectionHeader("По клиентам")
                RowsCard(byClient(rules), inset: 48) { line in
                    NavigationLink(value: CoachRoute.client(line.id)) {
                        ListRow(line.client.name + (line.client.isArchived ? " · архив" : ""), subtitle: line.text) { PersonAvatar(line.client, size: 36) }
                    }
                    .buttonStyle(.plain)
                }
            }
        }
        .navigationTitle("Статистика")
        .inlineNavigationTitle()
    }

    private struct Line: Identifiable {
        let client: Client
        let sessions: Int
        let text: String
        var id: String { client.id }
    }

    private func byClient(_ rules: Rules) -> [Line] {
        cabinet.snapshot.clients.map { c in
            let s = rules.stats(of: c.id)
            return Line(client: c, sessions: s.sessions,
                        text: "\(s.sessions) \(Fmt.plural(s.sessions, "сессия", "сессии", "сессий")) · \(Fmt.hours(s.minutes)) ч"
                            + (s.tasks > 0 ? " · задания \(s.tasksDone) из \(s.tasks)" : "") + (s.goals > 0 ? " · цели \(s.goalsDone) из \(s.goals)" : ""))
        }
        .sorted { ($1.sessions, $0.client.name) < ($0.sessions, $1.client.name) }
    }
}
