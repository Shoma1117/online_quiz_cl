/**
 * ConnectionStatus Container テスト
 *
 * connectionStoreと連携するConnectionStatus Containerのテスト
 */
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useConnectionStore } from '@/stores/connectionStore'
import { ConnectionStatusProvider } from './container'

// WebSocketコンテキストのモック
const mockConnect = vi.fn()
vi.mock('@/components/providers/websocket-provider', () => ({
  useWebSocket: () => ({
    connect: mockConnect,
    disconnect: vi.fn(),
    send: vi.fn(),
    isConnected: false,
    subscribe: vi.fn(),
    unsubscribe: vi.fn(),
  }),
}))

describe('ConnectionStatusProvider', () => {
  beforeEach(() => {
    // 各テスト前にストアをリセット
    act(() => {
      useConnectionStore.getState().reset()
    })
    mockConnect.mockClear()
  })

  describe('表示', () => {
    it('connected状態では何も表示しない', () => {
      act(() => {
        useConnectionStore.getState().setConnected()
      })

      const { container } = render(<ConnectionStatusProvider />)

      expect(container.firstChild).toBeNull()
    })

    it('connecting状態では接続中メッセージを表示', () => {
      act(() => {
        useConnectionStore.getState().connect()
      })

      render(<ConnectionStatusProvider />)

      expect(screen.getByText('サーバーに接続中...')).toBeInTheDocument()
    })

    it('error状態ではエラーメッセージを表示', () => {
      act(() => {
        useConnectionStore.getState().setError('テストエラー')
      })

      render(<ConnectionStatusProvider />)

      expect(screen.getByText('テストエラー')).toBeInTheDocument()
    })

    it('disconnected状態では切断メッセージを表示', () => {
      act(() => {
        useConnectionStore.getState().disconnect()
      })

      render(<ConnectionStatusProvider />)

      expect(screen.getByText('サーバーとの接続が切断されました')).toBeInTheDocument()
    })
  })

  describe('再接続', () => {
    it('error状態で再接続ボタンをクリックするとconnectが呼ばれる', async () => {
      const user = userEvent.setup()

      act(() => {
        useConnectionStore.getState().setError('接続エラー')
      })

      render(<ConnectionStatusProvider />)

      await user.click(screen.getByRole('button', { name: '再接続' }))

      expect(mockConnect).toHaveBeenCalledTimes(1)
    })

    it('disconnected状態で再接続ボタンをクリックするとconnectが呼ばれる', async () => {
      const user = userEvent.setup()

      act(() => {
        useConnectionStore.getState().disconnect()
      })

      render(<ConnectionStatusProvider />)

      await user.click(screen.getByRole('button', { name: '再接続' }))

      expect(mockConnect).toHaveBeenCalledTimes(1)
    })
  })

  describe('再接続試行回数', () => {
    it('reconnectAttemptsが表示される', () => {
      act(() => {
        useConnectionStore.getState().connect()
        useConnectionStore.getState().incrementReconnectAttempts()
        useConnectionStore.getState().incrementReconnectAttempts()
      })

      render(<ConnectionStatusProvider />)

      expect(screen.getByText(/再接続試行中.*2/)).toBeInTheDocument()
    })
  })
})
