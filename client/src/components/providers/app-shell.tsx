'use client'

/**
 * AppShell
 *
 * アプリ全体に必要なClient Componentsを提供するシェル
 * - ToastProvider: トースト通知
 * - ConnectionStatusProvider: 接続状態表示
 * - ErrorHandling: WebSocketエラーの自動処理
 * - ConnectionErrorHandling: 接続切断時のリダイレクト処理
 *
 * WebSocketProviderの内部に配置する必要がある
 *
 * @see docs/nextjs-basic-principle/part_2_composition_pattern.md
 */
import { useEffect } from 'react'
import { ToastProvider } from '@/components/shared/toast'
import { ConnectionStatusProvider } from '@/components/shared/connection-status'
import { useWebSocket } from '@/components/providers/websocket-provider'
import { useErrorHandler } from '@/hooks/useErrorHandler'
import { useConnectionErrorHandler } from '@/hooks/useConnectionErrorHandler'
import type { ErrorMessage } from '@/types/websocket'

interface AppShellProps {
  children: React.ReactNode
}

/**
 * 接続切断時のリダイレクト統合コンポーネント
 *
 * WebSocket接続が切断された際に名前入力ページへリダイレクト
 */
function ConnectionErrorHandlingIntegration() {
  useConnectionErrorHandler()
  return null
}

/**
 * エラーハンドリング統合コンポーネント
 *
 * WebSocketエラーメッセージを自動的にキャッチしてハンドリング
 */
function ErrorHandlingIntegration() {
  const { subscribe, unsubscribe } = useWebSocket()
  const { handleError } = useErrorHandler()

  useEffect(() => {
    // 全エラーコードタイプをsubscribe
    const errorCodes = [
      'ROOM_NOT_FOUND',
      'ROOM_MAX_PLAYERS',
      'NOT_HOST',
      'NOT_IN_ROOM',
      'YOU_IN_ROOM',
      'NOT_SET_NAME',
      'INSUFFICIENT_PLAYERS',
      'NOT_QUESTIONING_PHASE',
      'ALREADY_ANSWERED',
      'EMPTY_ANSWER',
      'NOT_VOTING_PHASE',
      'INVALID_VOTE_TARGET',
      'ALREADY_VOTED',
    ]

    const handlers: Array<{ type: string; handler: (msg: ErrorMessage) => void }> = []

    errorCodes.forEach((errorCode) => {
      const handler = (msg: ErrorMessage) => handleError(msg)
      subscribe(errorCode, handler as (msg: unknown) => void)
      handlers.push({ type: errorCode, handler: handler as (msg: ErrorMessage) => void })
    })

    return () => {
      handlers.forEach(({ type, handler }) => {
        unsubscribe(type, handler as (msg: unknown) => void)
      })
    }
  }, [subscribe, unsubscribe, handleError])

  return null
}

/**
 * アプリシェルコンポーネント
 *
 * @example
 * ```tsx
 * // layout.tsx
 * <WebSocketProvider>
 *   <AppShell>{children}</AppShell>
 * </WebSocketProvider>
 * ```
 */
export function AppShell({ children }: AppShellProps) {
  return (
    <>
      <ConnectionStatusProvider />
      <ToastProvider />
      <ErrorHandlingIntegration />
      <ConnectionErrorHandlingIntegration />
      {children}
    </>
  )
}
