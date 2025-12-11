/**
 * useConnectionErrorHandler Hook
 *
 * WebSocket接続切断を検出し、名前入力ページへリダイレクトするフック
 * - connected → disconnected/error への遷移を検出して即座にリダイレクト
 * - 初回接続前（初期状態）はリダイレクトしない
 * - 名前入力ページ（/）にいる場合はリダイレクトしない（ループ防止）
 */
import { useEffect, useRef } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { useConnectionStore, type ConnectionStatus } from '@/stores/connectionStore'
import { useErrorStore } from '@/stores/errorStore'

/**
 * 接続切断時のリダイレクト処理フック
 *
 * @example
 * ```tsx
 * function AppShell({ children }: { children: React.ReactNode }) {
 *   useConnectionErrorHandler()
 *   return <>{children}</>
 * }
 * ```
 */
export function useConnectionErrorHandler() {
  const router = useRouter()
  const pathname = usePathname()
  const status = useConnectionStore((state) => state.status)
  const reset = useConnectionStore((state) => state.reset)
  const showWarning = useErrorStore((state) => state.showWarning)

  // 前回の接続状態を記録
  const prevStatusRef = useRef<ConnectionStatus>(status)
  // 一度でもconnectedになったかを記録
  const wasConnectedRef = useRef(false)

  useEffect(() => {
    const prevStatus = prevStatusRef.current

    // connectedになった記録を更新
    if (status === 'connected') {
      wasConnectedRef.current = true
    }

    // 切断検出: connected → disconnected/error
    const isDisconnection = prevStatus === 'connected' && (status === 'disconnected' || status === 'error')

    if (isDisconnection && wasConnectedRef.current) {
      // 名前入力ページにいる場合はリダイレクトしない
      if (pathname !== '/') {
        // トースト表示
        showWarning('接続が切断されました。名前入力からやり直してください。')
        // ストアをリセット
        reset()
        // リダイレクト
        router.push('/')
      }
    }

    // 前回の状態を更新
    prevStatusRef.current = status
  }, [status, pathname, router, reset, showWarning])
}
