/**
 * useWebSocket フック
 *
 * WebSocket接続を管理するReactフック。
 * WebSocketProvider内で使用する必要がある。
 *
 * @see docs/specs/client-tdd/tasks.md - 2.5 useWebSocket フック
 */

// WebSocketProviderから再エクスポート
// これにより @/hooks/useWebSocket からインポート可能
export { useWebSocket } from '@/components/providers/websocket-provider'

// 型も再エクスポート（必要に応じて利用）
export type { ClientMessage } from '@/types/websocket'
