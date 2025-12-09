/**
 * RoomListContainer テスト
 *
 * ルーム一覧Containerコンポーネントのテスト
 * TDD: Red Phase - テストを先に書く
 *
 * @see docs/specs/client-tdd/tasks.md - 4.3 RoomListコンポーネント
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Server } from 'mock-socket'
import { RoomListContainer } from './container'
import { useRoomStore } from '@/stores/roomStore'
import { useConnectionStore } from '@/stores/connectionStore'
import { WebSocketProvider } from '@/components/providers/websocket-provider'
import type { ReactNode } from 'react'
import type { Room } from '@/types/websocket'

const TEST_URL = 'ws://localhost:8080'

// テスト用ルームデータ
const mockRooms: Room[] = [
  {
    roomId: 'room-1',
    roomName: 'テストルーム1',
    category: '一般',
    hostName: 'ホスト1',
    playerCount: 4,
    currentCount: 2,
  },
  {
    roomId: 'room-2',
    roomName: 'テストルーム2',
    category: '映画',
    hostName: 'ホスト2',
    playerCount: 6,
    currentCount: 3,
  },
]

describe('RoomListContainer', () => {
  let mockServer: Server

  const wrapper = ({ children }: { children: ReactNode }) => (
    <WebSocketProvider url={TEST_URL}>{children}</WebSocketProvider>
  )

  beforeEach(() => {
    // Reset stores
    useRoomStore.getState().reset()
    useConnectionStore.getState().reset()

    // Setup mock server
    mockServer = new Server(TEST_URL)
  })

  afterEach(() => {
    mockServer.close()
    vi.clearAllTimers()
    vi.useRealTimers()
  })

  describe('GET_ROOM_LIST送信', () => {
    it('マウント時にGET_ROOM_LISTを送信する', async () => {
      const receivedMessages: unknown[] = []

      mockServer.on('connection', (socket) => {
        socket.on('message', (data) => {
          const message = JSON.parse(data as string)
          receivedMessages.push(message)

          if (message.type === 'GET_ROOM_LIST') {
            socket.send(
              JSON.stringify({
                type: 'ROOM_LIST',
                rooms: mockRooms,
              })
            )
          }
        })
      })

      render(<RoomListContainer />, { wrapper })

      await waitFor(() => {
        expect(receivedMessages).toContainEqual({ type: 'GET_ROOM_LIST' })
      })
    })
  })

  describe('ROOM_LIST受信', () => {
    it('ROOM_LIST受信でルーム一覧が表示される', async () => {
      mockServer.on('connection', (socket) => {
        socket.on('message', (data) => {
          const message = JSON.parse(data as string)
          if (message.type === 'GET_ROOM_LIST') {
            socket.send(
              JSON.stringify({
                type: 'ROOM_LIST',
                rooms: mockRooms,
              })
            )
          }
        })
      })

      render(<RoomListContainer />, { wrapper })

      await waitFor(() => {
        expect(screen.getByText('テストルーム1')).toBeInTheDocument()
        expect(screen.getByText('テストルーム2')).toBeInTheDocument()
      })
    })

    it('ROOM_LIST受信でRoomStoreが更新される', async () => {
      mockServer.on('connection', (socket) => {
        socket.on('message', (data) => {
          const message = JSON.parse(data as string)
          if (message.type === 'GET_ROOM_LIST') {
            socket.send(
              JSON.stringify({
                type: 'ROOM_LIST',
                rooms: mockRooms,
              })
            )
          }
        })
      })

      render(<RoomListContainer />, { wrapper })

      await waitFor(() => {
        const state = useRoomStore.getState()
        expect(state.rooms).toHaveLength(2)
        expect(state.rooms[0].roomId).toBe('room-1')
      })
    })

    it('ROOM_LIST受信でローディングが終了する', async () => {
      mockServer.on('connection', (socket) => {
        socket.on('message', (data) => {
          const message = JSON.parse(data as string)
          if (message.type === 'GET_ROOM_LIST') {
            socket.send(
              JSON.stringify({
                type: 'ROOM_LIST',
                rooms: mockRooms,
              })
            )
          }
        })
      })

      render(<RoomListContainer />, { wrapper })

      // 最初はローディング表示
      expect(screen.getByText(/読み込み中/)).toBeInTheDocument()

      await waitFor(() => {
        expect(screen.queryByText(/読み込み中/)).not.toBeInTheDocument()
      })
    })
  })

  describe('JOIN_ROOM送信', () => {
    it('ルームクリックでJOIN_ROOMを送信する', async () => {
      const user = userEvent.setup()
      const receivedMessages: unknown[] = []

      mockServer.on('connection', (socket) => {
        socket.on('message', (data) => {
          const message = JSON.parse(data as string)
          receivedMessages.push(message)

          if (message.type === 'GET_ROOM_LIST') {
            socket.send(
              JSON.stringify({
                type: 'ROOM_LIST',
                rooms: mockRooms,
              })
            )
          }
        })
      })

      render(<RoomListContainer />, { wrapper })

      await waitFor(() => {
        expect(screen.getByText('テストルーム1')).toBeInTheDocument()
      })

      const roomCard = screen.getByText('テストルーム1').closest('button')!
      await user.click(roomCard)

      await waitFor(() => {
        expect(receivedMessages).toContainEqual({
          type: 'JOIN_ROOM',
          roomId: 'room-1',
        })
      })
    })

    it('JOIN_ROOM送信時にroomIdが正しく送信される', async () => {
      const user = userEvent.setup()
      const receivedMessages: unknown[] = []

      mockServer.on('connection', (socket) => {
        socket.on('message', (data) => {
          const message = JSON.parse(data as string)
          receivedMessages.push(message)

          if (message.type === 'GET_ROOM_LIST') {
            socket.send(
              JSON.stringify({
                type: 'ROOM_LIST',
                rooms: mockRooms,
              })
            )
          }
        })
      })

      render(<RoomListContainer />, { wrapper })

      await waitFor(() => {
        expect(screen.getByText('テストルーム2')).toBeInTheDocument()
      })

      const roomCard = screen.getByText('テストルーム2').closest('button')!
      await user.click(roomCard)

      await waitFor(() => {
        expect(receivedMessages).toContainEqual({
          type: 'JOIN_ROOM',
          roomId: 'room-2',
        })
      })
    })
  })

  describe('RoomStore連携', () => {
    it('ROOM_LIST受信後にRoomStoreの状態が表示される', async () => {
      mockServer.on('connection', (socket) => {
        socket.on('message', (data) => {
          const message = JSON.parse(data as string)
          if (message.type === 'GET_ROOM_LIST') {
            socket.send(
              JSON.stringify({
                type: 'ROOM_LIST',
                rooms: mockRooms,
              })
            )
          }
        })
      })

      render(<RoomListContainer />, { wrapper })

      // ROOM_LIST受信後、RoomStoreの状態がUIに反映される
      await waitFor(() => {
        // StoreにはmockRoomsが設定されている
        const state = useRoomStore.getState()
        expect(state.rooms).toHaveLength(2)
        // UIにはStoreの内容が表示される
        expect(screen.getByText('テストルーム1')).toBeInTheDocument()
        expect(screen.getByText('テストルーム2')).toBeInTheDocument()
      })
    })
  })
})
