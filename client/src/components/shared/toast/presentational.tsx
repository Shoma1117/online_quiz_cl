/**
 * Toast Presentational Component
 *
 * トースト通知のUI表示コンポーネント（純粋なUI）
 * Store連携はContainerで行う
 * NEON NOIR: ダーク背景、ネオンアクセントボーダー、タイプ別グローシャドウ
 *
 * @see docs/nextjs-basic-principle/part_2_container_presentational_pattern.md
 * @see docs/specs/frontend-redesign/design-spec.md - Toast Component
 */
import type { Toast, ToastType } from '@/stores/errorStore'

/**
 * NEON NOIR: トーストタイプ別のスタイル
 * - ダーク背景 + ネオンアクセントボーダー + タイプ別グローシャドウ
 */
const toastStyles: Record<ToastType, string> = {
  error: 'bg-bg-elevated/95 text-text-primary border-neon-red/50 shadow-[0_0_20px_var(--glow-red)]',
  warning: 'bg-bg-elevated/95 text-text-primary border-neon-gold/50 shadow-[0_0_20px_var(--glow-gold)]',
  success: 'bg-bg-elevated/95 text-text-primary border-neon-lime/50 shadow-[0_0_20px_var(--glow-lime)]',
  info: 'bg-bg-elevated/95 text-text-primary border-neon-cyan/50 shadow-[0_0_20px_var(--glow-cyan)]',
}

/**
 * NEON NOIR: トーストタイプ別のアイコンカラー
 */
const toastIconColors: Record<ToastType, string> = {
  error: 'text-neon-red',
  warning: 'text-neon-gold',
  success: 'text-neon-lime',
  info: 'text-neon-cyan',
}

/**
 * トーストタイプ別のアイコン
 */
const toastIcons: Record<ToastType, string> = {
  error: '✕',
  warning: '⚠',
  success: '✓',
  info: 'ℹ',
}

interface ToastItemProps {
  toast: Toast
  onClose: (id: string) => void
}

/**
 * 単一トースト表示コンポーネント
 * NEON NOIR: slide-in entrance animation
 */
export function ToastItem({ toast, onClose }: ToastItemProps) {
  return (
    <div
      role="alert"
      data-type={toast.type}
      className={`
        flex items-center gap-3 px-4 py-3
        rounded-lg border backdrop-blur-md
        animate-fade-in-up
        ${toastStyles[toast.type]}
      `}
    >
      <span className={`text-lg ${toastIconColors[toast.type]}`} aria-hidden="true">
        {toastIcons[toast.type]}
      </span>
      <span className="flex-1">{toast.message}</span>
      <button
        onClick={() => onClose(toast.id)}
        className="p-1 text-text-secondary hover:text-text-primary transition-colors"
        aria-label="閉じる"
      >
        <svg
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M6 18L18 6M6 6l12 12"
          />
        </svg>
      </button>
    </div>
  )
}

interface ToastContainerProps {
  toasts: Toast[]
  onClose: (id: string) => void
}

/**
 * トーストコンテナ（複数トースト管理）
 */
export function ToastContainer({ toasts, onClose }: ToastContainerProps) {
  return (
    <div
      data-testid="toast-container"
      className="fixed top-4 right-4 z-50 flex flex-col gap-2 max-w-md"
    >
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onClose={onClose} />
      ))}
    </div>
  )
}
