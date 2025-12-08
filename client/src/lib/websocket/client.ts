/**
 * WebSocketClient
 *
 * WebSocket接続を管理するクライアントクラス。
 * 30秒間隔でPingを送信し、Cloudflareのアイドルタイムアウト(100秒)に対応。
 *
 * @see docs/specs/client-tdd/tasks.md - 2.4 WebSocketクライアント
 */
import type { ClientMessage, ServerMessage } from '@/types/websocket'
import type { MessageHandlers } from './handlers'
import { useConnectionStore } from '@/stores/connectionStore'

const PING_INTERVAL = 30000 // 30秒

/**
 * WebSocketクライアント
 */
export class WebSocketClient {
  private ws: WebSocket | null = null
  private pingInterval: ReturnType<typeof setInterval> | null = null
  private url: string
  private handlers: MessageHandlers

  constructor(url: string, handlers: MessageHandlers) {
    this.url = url
    this.handlers = handlers
  }

  /**
   * 接続中かどうか
   */
  get isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN
  }

  /**
   * WebSocket接続を開始
   */
  connect(): void {
    const store = useConnectionStore.getState()

    // 既に接続中または接続済みなら何もしない
    if (this.ws && (this.ws.readyState === WebSocket.CONNECTING || this.ws.readyState === WebSocket.OPEN)) {
      return
    }

    store.connect()

    try {
      this.ws = new WebSocket(this.url)
      this.setupEventHandlers()
    } catch {
      store.setError('Failed to create WebSocket connection')
    }
  }

  /**
   * メッセージを送信
   */
  send(message: ClientMessage | { type: 'ping' }): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      return
    }

    this.ws.send(JSON.stringify(message))
  }

  /**
   * 接続を切断
   */
  disconnect(): void {
    this.stopPing()

    if (this.ws) {
      this.ws.close()
      this.ws = null
    }

    useConnectionStore.getState().disconnect()
  }

  /**
   * イベントハンドラを設定
   */
  private setupEventHandlers(): void {
    if (!this.ws) return

    this.ws.onopen = () => {
      useConnectionStore.getState().setConnected()
      this.startPing()
    }

    this.ws.onmessage = (event: MessageEvent) => {
      try {
        const message = JSON.parse(event.data) as ServerMessage
        this.handlers.handle(message)
      } catch {
        // JSON parse error - ignore invalid messages
      }
    }

    this.ws.onclose = () => {
      this.stopPing()
      useConnectionStore.getState().disconnect()
      this.ws = null
    }

    this.ws.onerror = () => {
      const store = useConnectionStore.getState()
      store.incrementReconnectAttempts()
      store.setError('WebSocket connection error')
    }
  }

  /**
   * Ping送信を開始（30秒間隔）
   */
  private startPing(): void {
    this.stopPing()
    this.pingInterval = setInterval(() => {
      this.send({ type: 'ping' })
    }, PING_INTERVAL)
  }

  /**
   * Ping送信を停止
   */
  private stopPing(): void {
    if (this.pingInterval) {
      clearInterval(this.pingInterval)
      this.pingInterval = null
    }
  }
}
