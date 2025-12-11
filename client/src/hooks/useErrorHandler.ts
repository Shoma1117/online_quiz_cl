/**
 * useErrorHandler Hook
 *
 * WebSocketエラーを処理し、トースト表示やリダイレクトを行う
 */
import { useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { useErrorStore } from '@/stores/errorStore'
import type { ErrorMessage, ErrorCode } from '@/types/websocket'

/**
 * リダイレクトが必要なエラーコードとリダイレクト先のマッピング
 */
const REDIRECT_ERRORS: Partial<Record<ErrorCode, string>> = {
  NOT_SET_NAME: '/',
  ROOM_NOT_FOUND: '/lobby',
  NOT_IN_ROOM: '/lobby',
}

/**
 * エラーハンドリングフック
 *
 * @returns handleError関数
 *
 * @example
 * ```tsx
 * function MyComponent() {
 *   const { handleError } = useErrorHandler()
 *
 *   // WebSocketエラー受信時
 *   useEffect(() => {
 *     const handler = (msg: ErrorMessage) => handleError(msg)
 *     subscribe('ERROR', handler)
 *     return () => unsubscribe('ERROR', handler)
 *   }, [handleError, subscribe, unsubscribe])
 * }
 * ```
 */
export function useErrorHandler() {
  const router = useRouter()
  const showError = useErrorStore((state) => state.showError)

  const handleError = useCallback(
    (errorMessage: ErrorMessage) => {
      // トースト表示
      showError(errorMessage.message)

      // リダイレクトが必要なエラーの場合
      const redirectPath = REDIRECT_ERRORS[errorMessage.type]
      if (redirectPath) {
        router.push(redirectPath)
      }
    },
    [router, showError]
  )

  return { handleError }
}
