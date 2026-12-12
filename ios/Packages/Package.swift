// swift-tools-version: 5.10
import PackageDescription

// Модули приложения. Каждая функция живёт в своём модуле и знает только
// Core (данные и правила), Backend (сервер) и DesignSystem (темы и общие элементы).
let package = Package(
    name: "CoachKit",
    platforms: [.iOS(.v17), .macOS(.v14)],
    products: [
        .library(name: "AppFeature", targets: ["AppFeature"]),
    ],
    dependencies: [
        .package(url: "https://github.com/supabase/supabase-swift.git", from: "2.20.0"),
    ],
    targets: [
        .target(name: "DesignSystem"),
        .target(name: "Core"),
        .target(name: "Backend", dependencies: [
            "Core",
            .product(name: "Supabase", package: "supabase-swift"),
        ]),
        // Общие для коуча и клиента куски экранов: формы, заглушка, уведомление.
        .target(name: "SharedViews", dependencies: ["Core", "DesignSystem"]),
        .target(name: "AuthFeature", dependencies: ["Core", "DesignSystem"]),
        // Задания, шаги и большие цели: экраны, общие для коуча и клиента.
        .target(name: "TasksFeature", dependencies: ["Core", "DesignSystem", "SharedViews"]),
        // Заметки, дневник, отзывы и анкета: экраны, общие для коуча и клиента.
        .target(name: "NotesFeature", dependencies: ["Core", "DesignSystem", "SharedViews"]),
        .target(name: "CoachFeature", dependencies: ["Core", "DesignSystem", "SharedViews", "TasksFeature", "NotesFeature"]),
        .target(name: "ClientFeature", dependencies: ["Core", "DesignSystem", "SharedViews", "TasksFeature", "NotesFeature"]),
        .target(name: "ProfileFeature", dependencies: ["Core", "DesignSystem", "SharedViews"]),
        .target(name: "AppFeature", dependencies: [
            "Core", "Backend", "DesignSystem", "SharedViews",
            "AuthFeature", "CoachFeature", "ClientFeature", "ProfileFeature",
        ]),
        .testTarget(name: "AppFeatureTests", dependencies: ["AppFeature", "Core", "Backend"]),
        .testTarget(name: "CoreTests", dependencies: ["Core"]),
    ]
)
