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
        .target(name: "AuthFeature", dependencies: ["Core", "DesignSystem"]),
        .target(name: "CoachFeature", dependencies: ["Core", "DesignSystem"]),
        .target(name: "ClientFeature", dependencies: ["Core", "DesignSystem"]),
        .target(name: "ProfileFeature", dependencies: ["Core", "DesignSystem"]),
        .target(name: "AppFeature", dependencies: [
            "Core", "Backend", "DesignSystem",
            "AuthFeature", "CoachFeature", "ClientFeature", "ProfileFeature",
        ]),
        .testTarget(name: "CoreTests", dependencies: ["Core"]),
    ]
)
