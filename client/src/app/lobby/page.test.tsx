/**
 * Lobbyページ テスト
 *
 * ロビーページの統合テスト
 * TDD: Red Phase - テストを先に書く
 *
 * @see docs/specs/client-tdd/tasks.md - 4.2 ロビー画面
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { Server } from 'mock-socket'
import LobbyPage from './page'
import { useRoomStore } from '@/stores/roomStore'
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

describe('LobbyPage', () => {
  let mockServer: Server

  const wrapper = ({ children }: { children: ReactNode }) => (
    <WebSocketProvider url={TEST_URL}>{children}</WebSocketProvider>
  )

  beforeEach(() => {
    // Reset stores
    useRoomStore.getState().reset()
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
    it('ロビーページが正常にレンダリングされる', async () => {
      mockServer.on('connection', (socket) => {
        socket.on('message', (data) => {
          const message = JSON.parse(data as string)
          if (message.type === 'GET_ROOM_LIST') {
            socket.send(
              JSON.stringify({
                type: 'ROOM_LIST',
                rooms: [],
              })
            )
          }
        })
      })

      render(<LobbyPage />, { wrapper })

      await waitFor(() => {
        expect(screen.getByRole('heading', { name: /ロビー|ルーム一覧/i })).toBeInTheDocument()
      })
    })

    it('LobbyContainerが含まれる', async () => {
      mockServer.on('connection', (socket) => {
        socket.on('message', (data) => {
          const message = JSON.parse(data as string)
          if (message.type === 'GET_ROOM_LIST') {
            socket.send(
              JSON.stringify({
                type: 'ROOM_LIST',
                rooms: [],
              })
            )
          }
        })
      })

      render(<LobbyPage />, { wrapper })

      await waitFor(() => {
        expect(screen.getByRole('button', { name: /ルームを作成|新規作成|作成/i })).toBeInTheDocument()
      })
    })
  })

  /**
   * チャット表示制御テスト (AS-005-6)
   * ルームに参加していない状態（ロビー）では、チャット機能は表示されない
   */
  describe('チャット表示制御 (AS-005-6)', () => {
    it('ロビー画面でChatPanelが表示されない', async () => {
      mockServer.on('connection', (socket) => {
        socket.on('message', (data) => {
          const message = JSON.parse(data as string)
          if (message.type === 'GET_ROOM_LIST') {
            socket.send(
              JSON.stringify({
                type: 'ROOM_LIST',
                rooms: [],
              })
            )
          }
        })
      })

      render(<LobbyPage />, { wrapper })

      await waitFor(() => {
        expect(screen.getByRole('heading', { name: /ロビー/i })).toBeInTheDocument()
      })

      // ChatPanelのUIが存在しないことを確認
      // ChatPanelPresentationはrole="log"でaria-label="チャットメッセージ"を持つ
      expect(screen.queryByRole('log', { name: /チャットメッセージ/i })).not.toBeInTheDocument()
    })

    it('ロビー画面でチャット入力フォームが表示されない', async () => {
      mockServer.on('connection', (socket) => {
        socket.on('message', (data) => {
          const message = JSON.parse(data as string)
          if (message.type === 'GET_ROOM_LIST') {
            socket.send(
              JSON.stringify({
                type: 'ROOM_LIST',
                rooms: [],
              })
            )
          }
        })
      })

      render(<LobbyPage />, { wrapper })

      await waitFor(() => {
        expect(screen.getByRole('heading', { name: /ロビー/i })).toBeInTheDocument()
      })

      // チャット入力フォームが存在しないことを確認
      expect(screen.queryByRole('form', { name: /チャット入力フォーム/i })).not.toBeInTheDocument()
    })

    it('ロビー画面でチャットメッセージ送信ボタンが表示されない', async () => {
      mockServer.on('connection', (socket) => {
        socket.on('message', (data) => {
          const message = JSON.parse(data as string)
          if (message.type === 'GET_ROOM_LIST') {
            socket.send(
              JSON.stringify({
                type: 'ROOM_LIST',
                rooms: [],
              })
            )
          }
        })
      })

      render(<LobbyPage />, { wrapper })

      await waitFor(() => {
        expect(screen.getByRole('heading', { name: /ロビー/i })).toBeInTheDocument()
      })

      // チャット送信ボタンが存在しないことを確認
      // 「ルームを作成」ボタンは存在するが、「送信」ボタンは存在しない
      expect(screen.queryByRole('button', { name: /送信/i })).not.toBeInTheDocument()
    })
  })
})
