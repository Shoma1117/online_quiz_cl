/**
 * ConnectionStore テスト
 *
 * WebSocket接続状態を管理するZustand storeのテスト
 */
import { describe, it, expect, beforeEach } from 'vitest'
import { useConnectionStore } from './connectionStore'

describe('ConnectionStore', () => {
  beforeEach(() => {
    // 各テスト前にstoreをリセット
    useConnectionStore.getState().reset()
  })

  describe('初期状態', () => {
    it('初期状態は disconnected である', () => {
      const state = useConnectionStore.getState()

      expect(state.status).toBe('disconnected')
    })

    it('初期状態でエラーは null である', () => {
      const state = useConnectionStore.getState()

      expect(state.error).toBeNull()
    })

    it('初期状態で再接続試行回数は 0 である', () => {
      const state = useConnectionStore.getState()

      expect(state.reconnectAttempts).toBe(0)
    })
  })

  describe('connect() アクション', () => {
    it('connect() で status が connecting になる', () => {
      useConnectionStore.getState().connect()

      const state = useConnectionStore.getState()
      expect(state.status).toBe('connecting')
    })

    it('connect() でエラーがクリアされる', () => {
      // まずエラー状態にする
      useConnectionStore.getState().setError('テストエラー')
      expect(useConnectionStore.getState().error).toBe('テストエラー')

      // connect() を呼ぶ
      useConnectionStore.getState().connect()

      expect(useConnectionStore.getState().error).toBeNull()
    })
  })

  describe('setConnected() アクション', () => {
    it('setConnected() で status が connected になる', () => {
      useConnectionStore.getState().setConnected()

      const state = useConnectionStore.getState()
      expect(state.status).toBe('connected')
    })

    it('setConnected() で再接続試行回数がリセットされる', () => {
      // まず再接続試行回数を増やす
      useConnectionStore.getState().incrementReconnectAttempts()
      useConnectionStore.getState().incrementReconnectAttempts()
      expect(useConnectionStore.getState().reconnectAttempts).toBe(2)

      // setConnected() を呼ぶ
      useConnectionStore.getState().setConnected()

      expect(useConnectionStore.getState().reconnectAttempts).toBe(0)
    })

    it('setConnected() でエラーがクリアされる', () => {
      // まずエラー状態にする
      useConnectionStore.getState().setError('接続エラー')

      // setConnected() を呼ぶ
      useConnectionStore.getState().setConnected()

      expect(useConnectionStore.getState().error).toBeNull()
    })
  })

  describe('setError() アクション', () => {
    it('setError() でエラーメッセージが設定される', () => {
      useConnectionStore.getState().setError('接続に失敗しました')

      const state = useConnectionStore.getState()
      expect(state.error).toBe('接続に失敗しました')
    })

    it('setError() で status が error になる', () => {
      useConnectionStore.getState().setError('接続エラー')

      const state = useConnectionStore.getState()
      expect(state.status).toBe('error')
    })
  })

  describe('disconnect() アクション', () => {
    it('disconnect() で status が disconnected になる', () => {
      // まず接続状態にする
      useConnectionStore.getState().setConnected()
      expect(useConnectionStore.getState().status).toBe('connected')

      // disconnect() を呼ぶ
      useConnectionStore.getState().disconnect()

      expect(useConnectionStore.getState().status).toBe('disconnected')
    })

    it('disconnect() でエラーがクリアされる', () => {
      // まずエラー状態にする
      useConnectionStore.getState().setError('エラー')

      // disconnect() を呼ぶ
      useConnectionStore.getState().disconnect()

      expect(useConnectionStore.getState().error).toBeNull()
    })
  })

  describe('incrementReconnectAttempts() アクション', () => {
    it('incrementReconnectAttempts() で再接続試行回数が増加する', () => {
      useConnectionStore.getState().incrementReconnectAttempts()

      expect(useConnectionStore.getState().reconnectAttempts).toBe(1)
    })

    it('複数回呼び出すと累積される', () => {
      useConnectionStore.getState().incrementReconnectAttempts()
      useConnectionStore.getState().incrementReconnectAttempts()
      useConnectionStore.getState().incrementReconnectAttempts()

      expect(useConnectionStore.getState().reconnectAttempts).toBe(3)
    })
  })

  describe('状態遷移テスト', () => {
    it('disconnected → connecting → connected の遷移', () => {
      const store = useConnectionStore.getState()

      // 初期状態
      expect(store.status).toBe('disconnected')

      // 接続開始
      store.connect()
      expect(useConnectionStore.getState().status).toBe('connecting')

      // 接続完了
      useConnectionStore.getState().setConnected()
      expect(useConnectionStore.getState().status).toBe('connected')
    })

    it('connected → disconnected の遷移', () => {
      // 接続状態にする
      useConnectionStore.getState().setConnected()
      expect(useConnectionStore.getState().status).toBe('connected')

      // 切断
      useConnectionStore.getState().disconnect()
      expect(useConnectionStore.getState().status).toBe('disconnected')
    })

    it('connecting → error の遷移', () => {
      // 接続中状態にする
      useConnectionStore.getState().connect()
      expect(useConnectionStore.getState().status).toBe('connecting')

      // エラー発生
      useConnectionStore.getState().setError('接続タイムアウト')
      expect(useConnectionStore.getState().status).toBe('error')
      expect(useConnectionStore.getState().error).toBe('接続タイムアウト')
    })

    it('error → connecting → connected への再接続遷移', () => {
      // エラー状態にする
      useConnectionStore.getState().setError('ネットワークエラー')
      useConnectionStore.getState().incrementReconnectAttempts()
      expect(useConnectionStore.getState().status).toBe('error')
      expect(useConnectionStore.getState().reconnectAttempts).toBe(1)

      // 再接続開始
      useConnectionStore.getState().connect()
      expect(useConnectionStore.getState().status).toBe('connecting')
      expect(useConnectionStore.getState().error).toBeNull()

      // 接続成功
      useConnectionStore.getState().setConnected()
      expect(useConnectionStore.getState().status).toBe('connected')
      expect(useConnectionStore.getState().reconnectAttempts).toBe(0)
    })
  })

  describe('reset() アクション', () => {
    it('reset() で全ての状態が初期化される', () => {
      // 状態を変更する
      useConnectionStore.getState().setConnected()
      useConnectionStore.getState().incrementReconnectAttempts()

      // リセット
      useConnectionStore.getState().reset()

      const state = useConnectionStore.getState()
      expect(state.status).toBe('disconnected')
      expect(state.error).toBeNull()
      expect(state.reconnectAttempts).toBe(0)
    })
  })
})
