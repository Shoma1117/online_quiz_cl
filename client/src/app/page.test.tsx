/**
 * Home page テスト
 *
 * トップページの統合テスト
 * - NameFormContainerが正しく表示されることを確認
 *
 * @see docs/specs/client-tdd/tasks.md
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { Server } from 'mock-socket'
import Home from './page'
import { useUserStore } from '@/stores/userStore'
import { useConnectionStore } from '@/stores/connectionStore'
import { WebSocketProvider } from '@/components/providers/websocket-provider'
import type { ReactNode } from 'react'

// Next.js router モック
const mockPush = vi.fn()
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
    replace: vi.fn(),
    prefetch: vi.fn(),
  }),
}))

const TEST_URL = 'ws://localhost:8080'

describe('Home page', () => {
  let mockServer: Server

  const wrapper = ({ children }: { children: ReactNode }) => (
    <WebSocketProvider url={TEST_URL}>{children}</WebSocketProvider>
  )

  beforeEach(() => {
    // Reset stores
    useUserStore.getState().reset()
    useConnectionStore.getState().reset()
    mockPush.mockClear()

    // Setup mock server
    mockServer = new Server(TEST_URL)
  })

  afterEach(() => {
    mockServer.close()
    vi.clearAllTimers()
    vi.useRealTimers()
  })

  describe('ページレンダリング', () => {
    it('ニックネーム入力フォームが表示される', async () => {
      render(<Home />, { wrapper })

      await waitFor(() => {
        expect(screen.getByLabelText(/ニックネーム|名前/i)).toBeInTheDocument()
      })
    })

    it('送信ボタンが表示される', async () => {
      render(<Home />, { wrapper })

      await waitFor(() => {
        expect(screen.getByRole('button', { name: /参加|送信|決定/i })).toBeInTheDocument()
      })
    })
  })
})
