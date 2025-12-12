/**
 * CreateRoomModalContainer テスト
 *
 * ルーム作成モーダルのContainerコンポーネントテスト
 * TDD: Red Phase - テストを先に書く
 *
 * @see docs/specs/client-tdd/tasks.md - 4.4 CreateRoomModal
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Server } from 'mock-socket'
import { CreateRoomModalContainer } from './container'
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

describe('CreateRoomModalContainer', () => {
  let mockServer: Server

  const wrapper = ({ children }: { children: ReactNode }) => (
    <WebSocketProvider url={TEST_URL}>{children}</WebSocketProvider>
  )

  const defaultProps = {
    isOpen: true,
    onClose: vi.fn(),
  }

  beforeEach(() => {
    // Reset stores
    useRoomStore.getState().reset()
    useConnectionStore.getState().reset()
    mockPush.mockClear()
    defaultProps.onClose.mockClear()

    // Setup mock server
    mockServer = new Server(TEST_URL)
  })

  afterEach(() => {
    mockServer.close()
    vi.clearAllTimers()
    vi.useRealTimers()
  })

  describe('モーダル表示', () => {
    it('isOpen=trueでモーダルが表示される', async () => {
      render(<CreateRoomModalContainer {...defaultProps} isOpen={true} />, {
        wrapper,
      })

      await waitFor(() => {
        expect(screen.getByRole('dialog')).toBeInTheDocument()
      })
    })

    it('isOpen=falseでモーダルが非表示になる', async () => {
      render(<CreateRoomModalContainer {...defaultProps} isOpen={false} />, {
        wrapper,
      })

      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
  })

  describe('CREATE_ROOM送信', () => {
    it('フォーム送信時にCREATE_ROOMメッセージが送信される', async () => {
      const serverReceived = vi.fn()

      mockServer.on('connection', (socket) => {
        socket.on('message', (data) => {
          serverReceived(JSON.parse(data as string))
        })
      })

      render(<CreateRoomModalContainer {...defaultProps} />, { wrapper })

      // ルーム名を入力
      const roomNameInput = await screen.findByRole('textbox', {
        name: /ルーム名/i,
      })
      await userEvent.type(roomNameInput, 'テストルーム')

      // カテゴリを選択（テスト環境の制限によりスキップ可能）
      // 送信
      const submitButton = screen.getByRole('button', { name: /作成|送信/i })
      await userEvent.click(submitButton)

      await waitFor(() => {
        expect(serverReceived).toHaveBeenCalledWith(
          expect.objectContaining({
            type: 'CREATE_ROOM',
            roomName: 'テストルーム',
          })
        )
      })
    })

    it('PLAYER_JOINED受信後にモーダルが閉じる', async () => {
      mockServer.on('connection', (socket) => {
        socket.on('message', (data) => {
          const message = JSON.parse(data as string)
          if (message.type === 'CREATE_ROOM') {
            // ROOM_CREATED送信後にPLAYER_JOINEDを送信
            socket.send(
              JSON.stringify({
                type: 'ROOM_CREATED',
                roomId: 'new-room-123',
              })
            )
            // サーバーからのPLAYER_JOINED
            socket.send(
              JSON.stringify({
                type: 'PLAYER_JOINED',
                nickName: 'ホスト',
                playerList: ['ホスト'],
                currentCount: 1,
              })
            )
          }
        })
      })

      render(<CreateRoomModalContainer {...defaultProps} />, { wrapper })

      const roomNameInput = await screen.findByRole('textbox', {
        name: /ルーム名/i,
      })
      await userEvent.type(roomNameInput, 'テストルーム')

      const submitButton = screen.getByRole('button', { name: /作成|送信/i })
      await userEvent.click(submitButton)

      await waitFor(() => {
        expect(defaultProps.onClose).toHaveBeenCalled()
      })
    })

    it('PLAYER_JOINED受信後にルームページへ遷移する', async () => {
      mockServer.on('connection', (socket) => {
        socket.on('message', (data) => {
          const message = JSON.parse(data as string)
          if (message.type === 'CREATE_ROOM') {
            // ROOM_CREATED送信後にPLAYER_JOINEDを送信
            socket.send(
              JSON.stringify({
                type: 'ROOM_CREATED',
                roomId: 'new-room-123',
              })
            )
            // サーバーからのPLAYER_JOINED
            socket.send(
              JSON.stringify({
                type: 'PLAYER_JOINED',
                nickName: 'ホスト',
                playerList: ['ホスト'],
                currentCount: 1,
              })
            )
          }
        })
      })

      render(<CreateRoomModalContainer {...defaultProps} />, { wrapper })

      const roomNameInput = await screen.findByRole('textbox', {
        name: /ルーム名/i,
      })
      await userEvent.type(roomNameInput, 'テストルーム')

      const submitButton = screen.getByRole('button', { name: /作成|送信/i })
      await userEvent.click(submitButton)

      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith('/room/new-room-123')
      })
    })

    it('PLAYER_JOINED受信時にプレイヤー情報がStoreに設定される', async () => {
      mockServer.on('connection', (socket) => {
        socket.on('message', (data) => {
          const message = JSON.parse(data as string)
          if (message.type === 'CREATE_ROOM') {
            socket.send(
              JSON.stringify({
                type: 'ROOM_CREATED',
                roomId: 'new-room-123',
              })
            )
            socket.send(
              JSON.stringify({
                type: 'PLAYER_JOINED',
                nickName: 'ホスト太郎',
                playerList: ['ホスト太郎'],
                currentCount: 1,
              })
            )
          }
        })
      })

      render(<CreateRoomModalContainer {...defaultProps} />, { wrapper })

      const roomNameInput = await screen.findByRole('textbox', {
        name: /ルーム名/i,
      })
      await userEvent.type(roomNameInput, 'テストルーム')

      const submitButton = screen.getByRole('button', { name: /作成|送信/i })
      await userEvent.click(submitButton)

      await waitFor(() => {
        const state = useRoomStore.getState()
        expect(state.players).toHaveLength(1)
        expect(state.players[0].nickName).toBe('ホスト太郎')
        expect(state.isPlayersLoaded).toBe(true)
      })
    })
  })

  describe('バリデーション', () => {
    it('ルーム名が空の場合、エラーメッセージが表示される', async () => {
      render(<CreateRoomModalContainer {...defaultProps} />, { wrapper })

      // ルーム名を入力せずに送信
      const submitButton = await screen.findByRole('button', {
        name: /作成|送信/i,
      })
      await userEvent.click(submitButton)

      await waitFor(() => {
        expect(
          screen.getByText(/ルーム名を入力してください/i)
        ).toBeInTheDocument()
      })
    })

    it('ルーム名が空の場合、CREATE_ROOMは送信されない', async () => {
      const serverReceived = vi.fn()

      mockServer.on('connection', (socket) => {
        socket.on('message', (data) => {
          serverReceived(JSON.parse(data as string))
        })
      })

      render(<CreateRoomModalContainer {...defaultProps} />, { wrapper })

      const submitButton = await screen.findByRole('button', {
        name: /作成|送信/i,
      })
      await userEvent.click(submitButton)

      // 少し待つ
      await new Promise((r) => setTimeout(r, 100))

      expect(serverReceived).not.toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'CREATE_ROOM',
        })
      )
    })
  })

  describe('モーダル閉じる', () => {
    it('キャンセルボタンクリックでonCloseが呼ばれる', async () => {
      render(<CreateRoomModalContainer {...defaultProps} />, { wrapper })

      const cancelButton = await screen.findByRole('button', {
        name: /キャンセル|閉じる|戻る/i,
      })
      await userEvent.click(cancelButton)

      expect(defaultProps.onClose).toHaveBeenCalledTimes(1)
    })
  })

  describe('ローディング状態', () => {
    it('送信中はボタンが無効化される', async () => {
      // サーバーからの応答を遅延させる
      mockServer.on('connection', (socket) => {
        socket.on('message', () => {
          // 応答しない（ローディング状態を維持）
        })
      })

      render(<CreateRoomModalContainer {...defaultProps} />, { wrapper })

      const roomNameInput = await screen.findByRole('textbox', {
        name: /ルーム名/i,
      })
      await userEvent.type(roomNameInput, 'テストルーム')

      const submitButton = screen.getByRole('button', { name: /作成|送信/i })
      await userEvent.click(submitButton)

      await waitFor(() => {
        expect(submitButton).toBeDisabled()
      })
    })
  })
})
