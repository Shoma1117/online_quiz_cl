/**
 * WaitingRoomContainer テスト
 *
 * 待機室のContainerコンポーネントテスト
 * TDD: Red Phase - テストを先に書く
 *
 * @see docs/specs/client-tdd/tasks.md - 6.1 WaitingRoom
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Server } from 'mock-socket'
import { WaitingRoomContainer } from './container'
import { useRoomStore } from '@/stores/roomStore'
import { useChatStore } from '@/stores/chatStore'
import { useGameStore } from '@/stores/gameStore'
import { useErrorStore } from '@/stores/errorStore'
import { useConnectionStore } from '@/stores/connectionStore'
import { WebSocketProvider } from '@/components/providers/websocket-provider'
import type { ReactNode } from 'react'
import type { Player } from '@/types/websocket'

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

describe('WaitingRoomContainer', () => {
  let mockServer: Server

  const wrapper = ({ children }: { children: ReactNode }) => (
    <WebSocketProvider url={TEST_URL}>{children}</WebSocketProvider>
  )

  const threePlayers: Player[] = [
    { playerId: 'host-1', nickName: 'ホスト太郎', isHost: true },
    { playerId: 'player-2', nickName: 'プレイヤー1', isHost: false },
    { playerId: 'player-3', nickName: 'プレイヤー2', isHost: false },
  ]

  const twoPlayers: Player[] = [
    { playerId: 'host-1', nickName: 'ホスト太郎', isHost: true },
    { playerId: 'player-2', nickName: 'プレイヤー1', isHost: false },
  ]

  beforeEach(() => {
    // Reset stores
    useRoomStore.getState().reset()
    useChatStore.getState().reset()
    useGameStore.getState().reset()
    useErrorStore.getState().reset()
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

  describe('ローディング状態', () => {
    it('isPlayersLoaded=falseの場合、ローディング表示がされる', async () => {
      // isPlayersLoaded=falseのまま
      useRoomStore.getState().setIsPlayersLoaded(false)
      useRoomStore.getState().setIsHost(true)

      render(<WaitingRoomContainer />, { wrapper })

      await waitFor(() => {
        expect(screen.getByText(/読み込み中/)).toBeInTheDocument()
      })
    })

    it('isPlayersLoaded=trueの場合、待機室が表示される', async () => {
      useRoomStore.getState().setPlayers(threePlayers)
      useRoomStore.getState().setIsHost(true)
      useRoomStore.getState().setIsPlayersLoaded(true)

      render(<WaitingRoomContainer />, { wrapper })

      await waitFor(() => {
        expect(screen.getByText('待機室')).toBeInTheDocument()
        expect(screen.queryByText(/読み込み中/)).not.toBeInTheDocument()
      })
    })
  })

  describe('RoomStore連携', () => {
    it('RoomStoreのplayersが表示される', async () => {
      // Storeにプレイヤーを設定
      useRoomStore.getState().setPlayers(threePlayers)
      useRoomStore.getState().setIsHost(true)
      useRoomStore.getState().setIsPlayersLoaded(true)

      render(<WaitingRoomContainer />, { wrapper })

      await waitFor(() => {
        expect(screen.getByText('ホスト太郎')).toBeInTheDocument()
        expect(screen.getByText('プレイヤー1')).toBeInTheDocument()
        expect(screen.getByText('プレイヤー2')).toBeInTheDocument()
      })
    })

    it('isHost=trueの場合、ゲーム開始ボタンが表示される', async () => {
      useRoomStore.getState().setPlayers(threePlayers)
      useRoomStore.getState().setIsHost(true)
      useRoomStore.getState().setIsPlayersLoaded(true)

      render(<WaitingRoomContainer />, { wrapper })

      await waitFor(() => {
        expect(
          screen.getByRole('button', { name: /ゲーム開始|スタート|開始/i })
        ).toBeInTheDocument()
      })
    })

    it('isHost=falseの場合、ゲーム開始ボタンが非表示になる', async () => {
      useRoomStore.getState().setPlayers(threePlayers)
      useRoomStore.getState().setIsHost(false)
      useRoomStore.getState().setIsPlayersLoaded(true)

      render(<WaitingRoomContainer />, { wrapper })

      await waitFor(() => {
        expect(screen.getByText('ホスト太郎')).toBeInTheDocument()
      })

      expect(
        screen.queryByRole('button', { name: /ゲーム開始|スタート|開始/i })
      ).not.toBeInTheDocument()
    })
  })

  describe('canStart計算', () => {
    it('3人以上でcanStart=trueとなり、ボタンが有効になる', async () => {
      useRoomStore.getState().setPlayers(threePlayers)
      useRoomStore.getState().setIsHost(true)
      useRoomStore.getState().setIsPlayersLoaded(true)

      render(<WaitingRoomContainer />, { wrapper })

      await waitFor(() => {
        expect(
          screen.getByRole('button', { name: /ゲーム開始|スタート|開始/i })
        ).toBeEnabled()
      })
    })

    it('2人以下でcanStart=falseとなり、ボタンが非活性になる', async () => {
      useRoomStore.getState().setPlayers(twoPlayers)
      useRoomStore.getState().setIsHost(true)
      useRoomStore.getState().setIsPlayersLoaded(true)

      render(<WaitingRoomContainer />, { wrapper })

      await waitFor(() => {
        expect(
          screen.getByRole('button', { name: /ゲーム開始|スタート|開始/i })
        ).toBeDisabled()
      })
    })
  })

  describe('START_GAME送信', () => {
    it('ゲーム開始ボタンクリックでSTART_GAMEメッセージが送信される', async () => {
      const serverReceived = vi.fn()

      mockServer.on('connection', (socket) => {
        socket.on('message', (data) => {
          serverReceived(JSON.parse(data as string))
        })
      })

      useRoomStore.getState().setPlayers(threePlayers)
      useRoomStore.getState().setIsHost(true)
      useRoomStore.getState().setIsPlayersLoaded(true)

      render(<WaitingRoomContainer />, { wrapper })

      const startButton = await screen.findByRole('button', {
        name: /ゲーム開始|スタート|開始/i,
      })
      await userEvent.click(startButton)

      await waitFor(() => {
        expect(serverReceived).toHaveBeenCalledWith(
          expect.objectContaining({
            type: 'START_GAME',
          })
        )
      })
    })
  })

  describe('LEAVE_ROOM送信', () => {
    it('退出ボタンクリックでLEAVE_ROOMメッセージが送信される', async () => {
      const serverReceived = vi.fn()

      mockServer.on('connection', (socket) => {
        socket.on('message', (data) => {
          serverReceived(JSON.parse(data as string))
        })
      })

      useRoomStore.getState().setPlayers(threePlayers)
      useRoomStore.getState().setIsHost(true)
      useRoomStore.getState().setIsPlayersLoaded(true)

      render(<WaitingRoomContainer />, { wrapper })

      const leaveButton = await screen.findByRole('button', {
        name: /退出|退室|戻る|ロビー/i,
      })
      await userEvent.click(leaveButton)

      await waitFor(() => {
        expect(serverReceived).toHaveBeenCalledWith(
          expect.objectContaining({
            type: 'LEAVE_ROOM',
          })
        )
      })
    })

    it('LEFT_ROOM受信後にロビーページへ遷移する', async () => {
      mockServer.on('connection', (socket) => {
        socket.on('message', (data) => {
          const message = JSON.parse(data as string)
          if (message.type === 'LEAVE_ROOM') {
            socket.send(
              JSON.stringify({
                type: 'LEFT_ROOM',
              })
            )
          }
        })
      })

      useRoomStore.getState().setPlayers(threePlayers)
      useRoomStore.getState().setIsHost(true)
      useRoomStore.getState().setIsPlayersLoaded(true)

      render(<WaitingRoomContainer />, { wrapper })

      const leaveButton = await screen.findByRole('button', {
        name: /退出|退室|戻る|ロビー/i,
      })
      await userEvent.click(leaveButton)

      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith('/lobby')
      })
    })

    it('LEFT_ROOM受信時に全てのストアがリセットされる', async () => {
      mockServer.on('connection', (socket) => {
        socket.on('message', (data) => {
          const message = JSON.parse(data as string)
          if (message.type === 'LEAVE_ROOM') {
            socket.send(
              JSON.stringify({
                type: 'LEFT_ROOM',
              })
            )
          }
        })
      })

      // ストアにデータを設定
      useRoomStore.getState().setPlayers(threePlayers)
      useRoomStore.getState().setIsHost(true)
      useRoomStore.getState().setIsPlayersLoaded(true)
      useChatStore.getState().addMessage('テスト', 'チャットメッセージ')
      useGameStore.getState().setPhase('QUESTIONING')
      useErrorStore.getState().showError('テストエラー')

      render(<WaitingRoomContainer />, { wrapper })

      const leaveButton = await screen.findByRole('button', {
        name: /退出|退室|戻る|ロビー/i,
      })
      await userEvent.click(leaveButton)

      await waitFor(() => {
        // 全てのストアがリセットされていることを確認
        expect(useChatStore.getState().messages).toHaveLength(0)
        expect(useGameStore.getState().phase).toBe('WAITING')
        expect(useRoomStore.getState().players).toHaveLength(0)
        expect(useErrorStore.getState().toasts).toHaveLength(0)
      })
    })
  })
})
