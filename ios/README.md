# Приложение для iPhone (SwiftUI)

Перенос прототипа v24 в нативное приложение. План пакетов: `handoff.md`, раздел «Перенос в iOS».

- `CoachApp.xcodeproj` — проект, открывать его в Xcode.
- `CoachApp/` — точка входа и иконка. Файлы в этой папке Xcode подхватывает сам.
- `Packages/` — модули: `DesignSystem` (темы и общие элементы), `Core` (данные и правила, с тестами),
  `Backend` (сервер Supabase, функции `ca_*`), `AuthFeature`, `TasksFeature` (задания и цели, общие для обеих ролей), `CoachFeature`, `ClientFeature`, `ProfileFeature`, `AppFeature`.

Сервер прежний (тестовый проект Supabase, схема v14). Тесты логики: `cd Packages && swift test`.
