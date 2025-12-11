/**
 * Toast Presentational Component
 *
 * トースト通知のUI表示コンポーネント（純粋なUI）
 * Store連携はContainerで行う
 *
 * @see docs/nextjs-basic-principle/part_2_container_presentational_pattern.md
 */
import type { Toast, ToastType } from '@/stores/errorStore'

/**
 * トーストタイプ別のスタイル
 */
const toastStyles: Record<ToastType, string> = {
  error: 'bg-red-500 text-white border-red-600',
  warning: 'bg-yellow-500 text-black border-yellow-600',
  success: 'bg-green-500 text-white border-green-600',
  info: 'bg-blue-500 text-white border-blue-600',
}

/**
 * トーストタイプ別のアイコン
 */
const toastIcons: Record<ToastType, string> = {
  error: '❌',
  warning: '⚠️',
  success: '✓',
  info: 'ℹ️',
}

interface ToastItemProps {
  toast: Toast
  onClose: (id: string) => void
}

/**
 * 単一トースト表示コンポーネント
 */
export function ToastItem({ toast, onClose }: ToastItemProps) {
  return (
    <div
      role="alert"
      data-type={toast.type}
      className={`flex items-center gap-3 px-4 py-3 rounded-lg border shadow-lg ${toastStyles[toast.type]}`}
    >
      <span className="text-lg" aria-hidden="true">
        {toastIcons[toast.type]}
      </span>
      <span className="flex-1">{toast.message}</span>
      <button
        onClick={() => onClose(toast.id)}
        className="p-1 hover:opacity-80 transition-opacity"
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
