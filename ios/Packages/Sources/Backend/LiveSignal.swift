import Foundation
import Supabase

/// Сигнал «что-то изменилось» через Supabase Realtime, как в веб-версии:
/// каждая сторона слушает свои каналы `ca:<код>` и перечитывает данные.
@MainActor
public final class LiveSignal {
    private let client: SupabaseClient
    private var channels: [String: RealtimeChannelV2] = [:]
    private var tasks: [String: Task<Void, Never>] = [:]

    public init(config: BackendConfig = .test) {
        client = SupabaseClient(supabaseURL: config.url, supabaseKey: config.key)
    }

    public func listen(to names: [String], onChange: @escaping @MainActor () -> Void) async {
        for name in names where channels[name] == nil {
            let channel = client.channel(name) { config in
                config.broadcast.receiveOwnBroadcasts = false
            }
            channels[name] = channel
            let stream = channel.broadcastStream(event: "chg")
            tasks[name] = Task { @MainActor in
                for await _ in stream {
                    onChange()
                }
            }
            await channel.subscribe()
        }
    }

    /// Сказать другой стороне, что мы что-то записали.
    public func notify() async {
        let stamp = Date().timeIntervalSince1970 * 1000
        let message: JSONObject = ["t": .double(stamp)]
        for channel in channels.values {
            await channel.broadcast(event: "chg", message: message)
        }
    }

    public func stop() async {
        for t in tasks.values { t.cancel() }
        tasks = [:]
        for channel in channels.values {
            await client.removeChannel(channel)
        }
        channels = [:]
    }
}
