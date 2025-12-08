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
import type { ClientMessage, ServerMessage } from '@/types/websocket'
import { useConnectionStore } from '@/stores/connectionStore'

/**
 * メッセージ購読コールバックの型
 */
type MessageSubscriber = (message: ServerMessage) => void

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
  /** メッセージタイプを購読 */
  subscribe: (type: string, callback: MessageSubscriber) => void
  /** 購読を解除 */
  unsubscribe: (type: string, callback: MessageSubscriber) => void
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
  const subscribersRef = useRef<Map<string, Set<MessageSubscriber>>>(new Map())
  const status = useConnectionStore((state) => state.status)

  // 購読者に通知するハンドラを作成
  const notifySubscribers = useCallback((message: ServerMessage) => {
    const messageType = message.type
    const subscribers = subscribersRef.current.get(messageType)
    if (subscribers) {
      subscribers.forEach((callback) => callback(message))
    }
  }, [])

  // クライアントの遅延初期化
  const getClient = useCallback(() => {
    if (!clientRef.current) {
      // 全てのメッセージタイプに対してsubscribersに通知するコールバックを追加
      const enhancedCallbacks: MessageCallbacks = {
        ...callbacks,
        onNameSet: (msg) => {
          callbacks.onNameSet?.(msg)
          notifySubscribers(msg)
        },
        onRoomList: (msg) => {
          callbacks.onRoomList?.(msg)
          notifySubscribers(msg)
        },
        onRoomCreated: (msg) => {
          callbacks.onRoomCreated?.(msg)
          notifySubscribers(msg)
        },
        onPlayerJoined: (msg) => {
          callbacks.onPlayerJoined?.(msg)
          notifySubscribers(msg)
        },
        onPlayerLeft: (msg) => {
          callbacks.onPlayerLeft?.(msg)
          notifySubscribers(msg)
        },
        onLeftRoom: (msg) => {
          callbacks.onLeftRoom?.(msg)
          notifySubscribers(msg)
        },
        onRoomWillDelete: (msg) => {
          callbacks.onRoomWillDelete?.(msg)
          notifySubscribers(msg)
        },
        onRoomDeleted: (msg) => {
          callbacks.onRoomDeleted?.(msg)
          notifySubscribers(msg)
        },
        onGameStarted: (msg) => {
          callbacks.onGameStarted?.(msg)
          notifySubscribers(msg)
        },
        onRoleAssigned: (msg) => {
          callbacks.onRoleAssigned?.(msg)
          notifySubscribers(msg)
        },
        onLLMAnswer: (msg) => {
          callbacks.onLLMAnswer?.(msg)
          notifySubscribers(msg)
        },
        onAnswerResult: (msg) => {
          callbacks.onAnswerResult?.(msg)
          notifySubscribers(msg)
        },
        onVotingStarted: (msg) => {
          callbacks.onVotingStarted?.(msg)
          notifySubscribers(msg)
        },
        onVoteAccepted: (msg) => {
          callbacks.onVoteAccepted?.(msg)
          notifySubscribers(msg)
        },
        onGameEnded: (msg) => {
          callbacks.onGameEnded?.(msg)
          notifySubscribers(msg)
        },
        onGameRestarted: (msg) => {
          callbacks.onGameRestarted?.(msg)
          notifySubscribers(msg)
        },
        onChat: (msg) => {
          callbacks.onChat?.(msg)
          notifySubscribers(msg)
        },
        onError: (msg) => {
          callbacks.onError?.(msg)
          notifySubscribers(msg)
        },
      }
      const handlers = createMessageHandlers(enhancedCallbacks)
      clientRef.current = new WebSocketClient(url, handlers)
    }
    return clientRef.current
  }, [url, callbacks, notifySubscribers])

  const connect = useCallback(() => {
    getClient().connect()
  }, [getClient])

  const disconnect = useCallback(() => {
    clientRef.current?.disconnect()
  }, [])

  const send = useCallback((message: ClientMessage) => {
    clientRef.current?.send(message)
  }, [])

  const subscribe = useCallback((type: string, callback: MessageSubscriber) => {
    if (!subscribersRef.current.has(type)) {
      subscribersRef.current.set(type, new Set())
    }
    subscribersRef.current.get(type)!.add(callback)
  }, [])

  const unsubscribe = useCallback((type: string, callback: MessageSubscriber) => {
    const subscribers = subscribersRef.current.get(type)
    if (subscribers) {
      subscribers.delete(callback)
    }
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
    subscribe,
    unsubscribe,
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
 *   const { connect, send, isConnected, subscribe, unsubscribe } = useWebSocket()
 *
 *   useEffect(() => {
 *     connect()
 *
 *     const handleNameSet = (msg) => {
 *       console.log('Name set:', msg.nickName)
 *     }
 *     subscribe('NAME_SET', handleNameSet)
 *
 *     return () => {
 *       unsubscribe('NAME_SET', handleNameSet)
 *     }
 *   }, [connect, subscribe, unsubscribe])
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
