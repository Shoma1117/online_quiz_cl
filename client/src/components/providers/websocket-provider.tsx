'use client'

/**
 * WebSocketProvider
 *
 * WebSocket接続をアプリ全体に提供するProvider。
 * Compositionパターン: childrenにServer Componentsを渡せる設計。
 *
 * @see docs/specs/client-tdd/tasks.md - 2.6 WebSocketProvider
 * @see docs/nextjs-basic-principle/part_2_composition_pattern.md
 */
import {
  createContext,
  useContext,
  useRef,
  useCallback,
  useEffect,
  type ReactNode,
} from 'react'
import { WebSocketClient } from '@/lib/websocket/client'
import { createMessageHandlers, type MessageCallbacks } from '@/lib/websocket/handlers'
import type { ClientMessage } from '@/types/websocket'
import { useConnectionStore } from '@/stores/connectionStore'

/**
 * WebSocketコンテキストの値の型
 */
interface WebSocketContextValue {
  /** WebSocket接続を開始 */
  connect: () => void
  /** WebSocket接続を切断 */
  disconnect: () => void
  /** メッセージを送信 */
  send: (message: ClientMessage) => void
  /** 接続済みかどうか */
  isConnected: boolean
}

const WebSocketContext = createContext<WebSocketContextValue | null>(null)

/**
 * WebSocketProviderのProps
 */
interface WebSocketProviderProps {
  children: ReactNode
  /** WebSocket接続先URL（デフォルト: 環境変数から取得） */
  url?: string
  /** メッセージハンドラコールバック */
  callbacks?: MessageCallbacks
}

/**
 * WebSocket接続を提供するProvider
 *
 * @example
 * ```tsx
 * // layout.tsx
 * <WebSocketProvider>
 *   {children}
 * </WebSocketProvider>
 * ```
 */
export function WebSocketProvider({
  children,
  url = process.env.NEXT_PUBLIC_WS_URL ?? 'ws://localhost:8080',
  callbacks = {},
}: WebSocketProviderProps) {
  const clientRef = useRef<WebSocketClient | null>(null)
  const status = useConnectionStore((state) => state.status)

  // クライアントの遅延初期化
  const getClient = useCallback(() => {
    if (!clientRef.current) {
      const handlers = createMessageHandlers(callbacks)
      clientRef.current = new WebSocketClient(url, handlers)
    }
    return clientRef.current
  }, [url, callbacks])

  const connect = useCallback(() => {
    getClient().connect()
  }, [getClient])

  const disconnect = useCallback(() => {
    clientRef.current?.disconnect()
  }, [])

  const send = useCallback((message: ClientMessage) => {
    clientRef.current?.send(message)
  }, [])

  // アンマウント時にクリーンアップ
  useEffect(() => {
    return () => {
      clientRef.current?.disconnect()
    }
  }, [])

  const value: WebSocketContextValue = {
    connect,
    disconnect,
    send,
    isConnected: status === 'connected',
  }

  return (
    <WebSocketContext.Provider value={value}>
      {children}
    </WebSocketContext.Provider>
  )
}

/**
 * WebSocketコンテキストを使用するカスタムフック
 *
 * @throws {Error} WebSocketProvider外で使用された場合
 *
 * @example
 * ```tsx
 * function MyComponent() {
 *   const { connect, send, isConnected } = useWebSocket()
 *
 *   useEffect(() => {
 *     connect()
 *   }, [connect])
 *
 *   return <div>{isConnected ? 'Connected' : 'Disconnected'}</div>
 * }
 * ```
 */
export function useWebSocket(): WebSocketContextValue {
  const context = useContext(WebSocketContext)
  if (!context) {
    throw new Error('useWebSocket must be used within a WebSocketProvider')
  }
  return context
}
