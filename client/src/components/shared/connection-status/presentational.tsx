/**
 * ConnectionStatus Presentational Component
 *
 * 接続状態を表示するUI（純粋なUI）
 * Store連携はContainerで行う
 * NEON NOIR: ダークサーフェス背景、ステータス別のネオンアクセント
 *
 * @see docs/nextjs-basic-principle/part_2_container_presentational_pattern.md
 * @see docs/specs/frontend-redesign/design-spec.md - Connection Status Component
 */
import type { ConnectionStatus } from '@/stores/connectionStore'

/**
 * NEON NOIR: 接続状態別のスタイル
 * - ダークサーフェス背景 + サブトルボーダー + ステータス別ネオンアクセント
 */
const statusStyles: Record<Exclude<ConnectionStatus, 'connected'>, string> = {
  connecting: 'bg-bg-surface/95 text-neon-gold border-neon-gold/30 shadow-[0_0_10px_var(--glow-gold)]',
  disconnected: 'bg-bg-surface/95 text-text-secondary border-white/10',
  error: 'bg-bg-surface/95 text-neon-red border-neon-red/30 shadow-[0_0_10px_var(--glow-red)]',
}

/**
 * NEON NOIR: 接続状態別のスピナーカラー
 */
const spinnerColors: Record<Exclude<ConnectionStatus, 'connected'>, string> = {
  connecting: 'text-neon-gold',
  disconnected: 'text-text-muted',
  error: 'text-neon-red',
}

/**
 * 接続状態別のメッセージ
 */
const statusMessages: Record<Exclude<ConnectionStatus, 'connected'>, string> = {
  connecting: 'サーバーに接続中...',
  disconnected: 'サーバーとの接続が切断されました',
  error: '接続エラーが発生しました',
}

interface ConnectionStatusDisplayProps {
  status: ConnectionStatus
  error: string | null
  reconnectAttempts: number
  onReconnect: () => void
}

/**
 * 接続状態表示コンポーネント
 * NEON NOIR: ダークテーマ適合
 *
 * - connected: 非表示
 * - connecting: 接続中メッセージ（再接続試行中の場合は回数も）+ ゴールドアクセント
 * - disconnected: 切断メッセージ + 再接続ボタン
 * - error: エラーメッセージ + 再接続ボタン + レッドアクセント
 */
export function ConnectionStatusDisplay({
  status,
  error,
  reconnectAttempts,
  onReconnect,
}: ConnectionStatusDisplayProps) {
  // connected状態では何も表示しない
  if (status === 'connected') {
    return null
  }

  const showReconnectButton = status === 'error' || status === 'disconnected'
  const message = error ?? statusMessages[status]

  return (
    <div
      role="status"
      data-status={status}
      className={`
        fixed top-0 left-0 right-0 z-50
        flex items-center justify-center gap-4
        px-4 py-3 border-b backdrop-blur-md
        animate-fade-in-up
        ${statusStyles[status]}
      `}
    >
      <div className="flex items-center gap-2">
        {status === 'connecting' && (
          <svg
            className={`animate-spin h-4 w-4 ${spinnerColors[status]}`}
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        )}
        <span>{message}</span>
        {reconnectAttempts > 0 && status === 'connecting' && (
          <span className="text-sm text-text-muted">（再接続試行中: {reconnectAttempts}回目）</span>
        )}
      </div>

      {showReconnectButton && (
        <button
          onClick={onReconnect}
          className="
            px-4 py-1 rounded-md text-sm font-medium
            bg-bg-elevated border border-white/10
            text-text-primary
            hover:border-neon-cyan/50 hover:shadow-[0_0_10px_var(--glow-cyan)]
            transition-all duration-200
          "
        >
          再接続
        </button>
      )}
    </div>
  )
}
