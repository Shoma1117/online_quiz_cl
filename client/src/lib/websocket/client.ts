/**
 * WebSocketClient
 *
 * WebSocket接続を管理するクライアントクラス。
 * 30秒間隔でPingを送信し、Cloudflareのアイドルタイムアウト(100秒)に対応。
 * 切断時は最大5回まで自動再接続を試みる（FR-004）。
 *
 * @see docs/specs/client-tdd/tasks.md - 2.4 WebSocketクライアント
 */
import type { ClientMessage, ServerMessage } from '@/types/websocket'
import type { MessageHandlers } from './handlers'
import { useConnectionStore } from '@/stores/connectionStore'

const PING_INTERVAL = 30000 // 30秒
const MAX_RECONNECT_ATTEMPTS = 5
const RECONNECT_DELAY = 1000 // 1秒（SC-009: 5秒以内に再接続を開始）

/**
 * WebSocketクライアント
 */
export class WebSocketClient {
  private ws: WebSocket | null = null
  private pingInterval: ReturnType<typeof setInterval> | null = null
  private reconnectTimeout: ReturnType<typeof setTimeout> | null = null
  private url: string
  private handlers: MessageHandlers
  private isManualDisconnect: boolean = false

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

    // 手動切断フラグをリセット
    this.isManualDisconnect = false
    this.stopReconnect()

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
   * 接続を切断（手動切断）
   */
  disconnect(): void {
    this.isManualDisconnect = true
    this.stopPing()
    this.stopReconnect()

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
      const store = useConnectionStore.getState()
      store.disconnect()
      this.ws = null

      // 手動切断でない場合は自動再接続を試みる
      if (!this.isManualDisconnect) {
        this.scheduleReconnect()
      }
    }

    this.ws.onerror = () => {
      // エラー発生時はoncloseも呼ばれるため、ここでは状態を変更しない
      // 再接続カウントはscheduleReconnect()で管理
    }
  }

  /**
   * 自動再接続をスケジュール
   */
  private scheduleReconnect(): void {
    const store = useConnectionStore.getState()

    // 最大試行回数に達した場合はエラー状態にして終了
    if (store.reconnectAttempts >= MAX_RECONNECT_ATTEMPTS) {
      store.setError('接続に失敗しました。再接続ボタンを押してください。')
      return
    }

    store.incrementReconnectAttempts()

    // 再接続をスケジュール
    this.reconnectTimeout = setTimeout(() => {
      this.connect()
    }, RECONNECT_DELAY)
  }

  /**
   * 再接続タイマーを停止
   */
  private stopReconnect(): void {
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout)
      this.reconnectTimeout = null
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
