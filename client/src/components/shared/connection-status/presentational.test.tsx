/**
 * ConnectionStatus Presentational テスト
 *
 * 接続状態表示UIコンポーネントのテスト
 */
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ConnectionStatusDisplay } from './presentational'

describe('ConnectionStatusDisplay', () => {
  describe('接続状態の表示', () => {
    it('connected状態では何も表示しない', () => {
      const { container } = render(
        <ConnectionStatusDisplay
          status="connected"
          error={null}
          reconnectAttempts={0}
          onReconnect={() => {}}
        />
      )

      // 何も表示されない
      expect(container.firstChild).toBeNull()
    })

    it('connecting状態では接続中メッセージを表示', () => {
      render(
        <ConnectionStatusDisplay
          status="connecting"
          error={null}
          reconnectAttempts={0}
          onReconnect={() => {}}
        />
      )

      expect(screen.getByText('サーバーに接続中...')).toBeInTheDocument()
    })

    it('disconnected状態では切断メッセージを表示', () => {
      render(
        <ConnectionStatusDisplay
          status="disconnected"
          error={null}
          reconnectAttempts={0}
          onReconnect={() => {}}
        />
      )

      expect(screen.getByText('サーバーとの接続が切断されました')).toBeInTheDocument()
    })

    it('error状態ではエラーメッセージを表示', () => {
      render(
        <ConnectionStatusDisplay
          status="error"
          error="接続に失敗しました"
          reconnectAttempts={3}
          onReconnect={() => {}}
        />
      )

      expect(screen.getByText('接続に失敗しました')).toBeInTheDocument()
    })
  })

  describe('再接続試行回数', () => {
    it('reconnectAttempts > 0 の場合、試行回数を表示', () => {
      render(
        <ConnectionStatusDisplay
          status="connecting"
          error={null}
          reconnectAttempts={3}
          onReconnect={() => {}}
        />
      )

      expect(screen.getByText(/再接続試行中.*3/)).toBeInTheDocument()
    })

    it('reconnectAttempts = 0 の場合、試行回数は表示しない', () => {
      render(
        <ConnectionStatusDisplay
          status="connecting"
          error={null}
          reconnectAttempts={0}
          onReconnect={() => {}}
        />
      )

      expect(screen.queryByText(/再接続試行中/)).not.toBeInTheDocument()
    })
  })

  describe('再接続ボタン', () => {
    it('error状態で再接続ボタンが表示される', () => {
      render(
        <ConnectionStatusDisplay
          status="error"
          error="エラー"
          reconnectAttempts={5}
          onReconnect={() => {}}
        />
      )

      expect(screen.getByRole('button', { name: '再接続' })).toBeInTheDocument()
    })

    it('disconnected状態で再接続ボタンが表示される', () => {
      render(
        <ConnectionStatusDisplay
          status="disconnected"
          error={null}
          reconnectAttempts={0}
          onReconnect={() => {}}
        />
      )

      expect(screen.getByRole('button', { name: '再接続' })).toBeInTheDocument()
    })

    it('connecting状態では再接続ボタンは表示されない', () => {
      render(
        <ConnectionStatusDisplay
          status="connecting"
          error={null}
          reconnectAttempts={0}
          onReconnect={() => {}}
        />
      )

      expect(screen.queryByRole('button', { name: '再接続' })).not.toBeInTheDocument()
    })

    it('再接続ボタンをクリックするとonReconnectが呼ばれる', async () => {
      const user = userEvent.setup()
      const onReconnect = vi.fn()

      render(
        <ConnectionStatusDisplay
          status="error"
          error="エラー"
          reconnectAttempts={5}
          onReconnect={onReconnect}
        />
      )

      await user.click(screen.getByRole('button', { name: '再接続' }))

      expect(onReconnect).toHaveBeenCalledTimes(1)
    })
  })

  describe('スタイル', () => {
    it('error状態ではエラースタイルが適用される', () => {
      render(
        <ConnectionStatusDisplay
          status="error"
          error="エラー"
          reconnectAttempts={0}
          onReconnect={() => {}}
        />
      )

      const banner = screen.getByRole('status')
      expect(banner).toHaveAttribute('data-status', 'error')
    })

    it('connecting状態では接続中スタイルが適用される', () => {
      render(
        <ConnectionStatusDisplay
          status="connecting"
          error={null}
          reconnectAttempts={0}
          onReconnect={() => {}}
        />
      )

      const banner = screen.getByRole('status')
      expect(banner).toHaveAttribute('data-status', 'connecting')
    })
  })
})
