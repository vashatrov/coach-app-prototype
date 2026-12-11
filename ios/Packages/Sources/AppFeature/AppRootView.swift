import SwiftUI
import Core
import DesignSystem
import AuthFeature
import CoachFeature
import ClientFeature
import ProfileFeature

public enum AppInfo {
    public static let version = "Версия iOS 0.1 · пакет iOS-1 · сервер: схема v14"
}

/// Корень приложения: вход, или вкладки коуча, или вкладки клиента.
public struct AppRootView: View {
    @State private var model = AppModel()
    @State private var theme = ThemeStore()
    @State private var showProfile = false
    @State private var showAddAccount = false
    @Environment(\.scenePhase) private var phase

    public init() {}

    public var body: some View {
        ThemedRoot(store: theme) {
            content
                .sheet(isPresented: $showProfile) {
                    ThemedRoot(store: theme) {
                        if let a = model.current {
                            ProfileView(
                                account: a,
                                accounts: model.accounts,
                                theme: theme,
                                version: AppInfo.version,
                                onSwitch: { acc in
                                    model.switchTo(acc)
                                    showProfile = false
                                },
                                onAdd: { showAddAccount = true },
                                onSignOut: { acc in
                                    showProfile = false
                                    model.signOut(acc)
                                },
                                onClose: { showProfile = false }
                            )
                            .sheet(isPresented: $showAddAccount) {
                                ThemedRoot(store: theme) {
                                    AuthFlow(actions: actions(closing: true), onCancel: { showAddAccount = false })
                                }
                            }
                        }
                    }
                }
        }
        .task { model.start() }
        .onChange(of: phase) { _, newPhase in
            if newPhase == .active {
                Task { await model.refresh() }
            }
        }
    }

    @ViewBuilder private var content: some View {
        if let a = model.current {
            Group {
                switch a.role {
                case .coach:
                    CoachShell(snapshot: model.snapshot, account: a, sync: model.sync,
                               onProfile: { showProfile = true },
                               onRefresh: { await model.refresh() })
                case .client:
                    ClientShell(snapshot: model.snapshot, account: a, sync: model.sync,
                                onProfile: { showProfile = true },
                                onRefresh: { await model.refresh() })
                }
            }
            .id(a.id)
        } else {
            AuthFlow(actions: actions(closing: false))
        }
    }

    private func actions(closing: Bool) -> AuthActions {
        let model = self.model
        let close = {
            if closing {
                showAddAccount = false
                showProfile = false
            }
        }
        return AuthActions(
            openCoach: { input in
                try await model.openCoach(input)
                await MainActor.run { close() }
            },
            createCabinet: { name in
                try await model.createCabinet(name: name)
                await MainActor.run { close() }
            },
            joinClient: { input in
                try await model.joinClient(input)
                await MainActor.run { close() }
            }
        )
    }
}
