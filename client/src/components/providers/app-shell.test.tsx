/**
 * AppShell テスト
 *
 * アプリ全体のエラーハンドリング統合テスト
 */
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import { useErrorStore } from '@/stores/errorStore'
import { useConnectionStore } from '@/stores/connectionStore'
import { AppShell } from './app-shell'

// WebSocketコンテキストのモック
const mockSubscribe = vi.fn()
const mockUnsubscribe = vi.fn()

vi.mock('@/components/providers/websocket-provider', () => ({
  useWebSocket: () => ({
    connect: vi.fn(),
    disconnect: vi.fn(),
    send: vi.fn(),
    isConnected: false,
    subscribe: mockSubscribe,
    unsubscribe: mockUnsubscribe,
  }),
}))

// Next.js routerのモック
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    back: vi.fn(),
  }),
  usePathname: () => '/lobby',
}))

describe('AppShell', () => {
  beforeEach(() => {
    act(() => {
      useErrorStore.getState().clearToasts()
      useConnectionStore.getState().reset()
    })
    mockSubscribe.mockClear()
    mockUnsubscribe.mockClear()
  })

  describe('レンダリング', () => {
    it('childrenをレンダリングする', () => {
      render(
        <AppShell>
          <div data-testid="test-child">テストコンテンツ</div>
        </AppShell>
      )

      expect(screen.getByTestId('test-child')).toBeInTheDocument()
      expect(screen.getByText('テストコンテンツ')).toBeInTheDocument()
    })

    it('ToastContainerをレンダリングする', () => {
      render(<AppShell>children</AppShell>)

      expect(screen.getByTestId('toast-container')).toBeInTheDocument()
    })
  })

  describe('エラーメッセージsubscription', () => {
    it('全エラーコードにsubscribeする', () => {
      render(<AppShell>children</AppShell>)

      // 全13種類のエラーコードにsubscribeされる
      expect(mockSubscribe).toHaveBeenCalledTimes(13)

      // 代表的なエラーコードが登録されているか確認
      const subscribedTypes = mockSubscribe.mock.calls.map((call) => call[0])
      expect(subscribedTypes).toContain('ROOM_NOT_FOUND')
      expect(subscribedTypes).toContain('NOT_SET_NAME')
      expect(subscribedTypes).toContain('NOT_HOST')
      expect(subscribedTypes).toContain('INSUFFICIENT_PLAYERS')
    })

    it('アンマウント時にunsubscribeする', () => {
      const { unmount } = render(<AppShell>children</AppShell>)

      unmount()

      // 全エラーコードがunsubscribeされる
      expect(mockUnsubscribe).toHaveBeenCalledTimes(13)
    })
  })

  describe('トースト表示', () => {
    it('errorStoreにトーストがあれば表示される', () => {
      act(() => {
        useErrorStore.getState().showError('テストエラー')
      })

      render(<AppShell>children</AppShell>)

      expect(screen.getByText('テストエラー')).toBeInTheDocument()
    })
  })
})
