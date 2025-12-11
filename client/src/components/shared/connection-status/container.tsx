'use client'

/**
 * ConnectionStatus Container
 *
 * connectionStoreと連携して接続状態を表示するContainer
 *
 * @see docs/nextjs-basic-principle/part_2_container_presentational_pattern.md
 */
import { useConnectionStore } from '@/stores/connectionStore'
import { useWebSocket } from '@/components/providers/websocket-provider'
import { ConnectionStatusDisplay } from './presentational'

/**
 * 接続状態表示Provider
 *
 * アプリ全体で接続状態を表示するために使用
 * layout.tsxに配置することを想定
 */
export function ConnectionStatusProvider() {
  const status = useConnectionStore((state) => state.status)
  const error = useConnectionStore((state) => state.error)
  const reconnectAttempts = useConnectionStore((state) => state.reconnectAttempts)
  const { connect } = useWebSocket()

  return (
    <ConnectionStatusDisplay
      status={status}
      error={error}
      reconnectAttempts={reconnectAttempts}
      onReconnect={connect}
    />
  )
}
