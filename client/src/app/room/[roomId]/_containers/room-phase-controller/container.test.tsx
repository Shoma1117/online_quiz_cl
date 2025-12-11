/**
 * RoomPhaseControllerContainer テスト
 *
 * @see docs/nextjs-basic-principle/part_2_container_presentational_pattern.md
 */

import { render, screen, act } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { RoomPhaseControllerContainer } from './container'

// WebSocketProviderモック
const mockSend = vi.fn()
const mockConnect = vi.fn()
const mockSubscribe = vi.fn()
const mockUnsubscribe = vi.fn()

vi.mock('@/components/providers/websocket-provider', () => ({
  useWebSocket: () => ({
    send: mockSend,
    connect: mockConnect,
    subscribe: mockSubscribe,
    unsubscribe: mockUnsubscribe,
  }),
}))

// RoomStoreモック
const mockRoomStore = {
  players: [
    { playerId: '1', nickName: 'Player1', isHost: true },
    { playerId: '2', nickName: 'Player2' },
  ],
  isHost: true,
  currentRoom: { roomId: 'room1', roomName: 'Test Room', category: 'general', hostName: 'Player1', playerCount: 4 },
}

vi.mock('@/stores/roomStore', () => ({
  useRoomStore: vi.fn((selector) => {
    if (typeof selector === 'function') {
      return selector(mockRoomStore)
    }
    return mockRoomStore
  }),
}))

// ChatStoreモック
const mockResetChat = vi.fn()
vi.mock('@/stores/chatStore', () => ({
  useChatStore: vi.fn((selector) => {
    const state = { messages: [], addMessage: vi.fn(), reset: mockResetChat }
    if (typeof selector === 'function') {
      return selector(state)
    }
    return state
  }),
}))

// ErrorStoreモック
const mockResetError = vi.fn()
vi.mock('@/stores/errorStore', () => ({
  useErrorStore: vi.fn((selector) => {
    const state = { toasts: [], reset: mockResetError }
    if (typeof selector === 'function') {
      return selector(state)
    }
    return state
  }),
}))

// UserStoreモック
vi.mock('@/stores/userStore', () => ({
  useUserStore: vi.fn((selector) => {
    const state = { nickName: 'TestUser', isNameSet: true }
    if (typeof selector === 'function') {
      return selector(state)
    }
    return state
  }),
}))

// next/navigationモック
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    back: vi.fn(),
  }),
  useParams: () => ({
    roomId: 'room1',
  }),
}))

describe('RoomPhaseControllerContainer', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('WAITINGフェーズ', () => {
    it('WaitingRoomが表示される', () => {
      render(<RoomPhaseControllerContainer />)

      // WaitingRoomPresentationの内容が表示される
      expect(screen.getByText('待機室')).toBeInTheDocument()
    })

    it('プレイヤー一覧が表示される', () => {
      render(<RoomPhaseControllerContainer />)

      expect(screen.getByText('Player1')).toBeInTheDocument()
      expect(screen.getByText('Player2')).toBeInTheDocument()
    })
  })

  describe('ChatPanel', () => {
    it('ChatPanelが表示される', () => {
      render(<RoomPhaseControllerContainer />)

      // ChatPanelPresentationの内容が表示される
      expect(screen.getByPlaceholderText('メッセージを入力...')).toBeInTheDocument()
    })
  })

  describe('レイアウト', () => {
    it('メインコンテンツとサイドバーが表示される', () => {
      render(<RoomPhaseControllerContainer />)

      // 待機室（メインコンテンツ）
      expect(screen.getByText('待機室')).toBeInTheDocument()

      // チャットパネル（サイドバー）- 入力フィールドで確認
      expect(screen.getByPlaceholderText('メッセージを入力...')).toBeInTheDocument()
    })
  })

  describe('GAME_RESTARTEDハンドラ', () => {
    it('GAME_RESTARTED受信時にchatStoreとerrorStoreがリセットされる', () => {
      render(<RoomPhaseControllerContainer />)

      // subscribeが呼ばれているか確認
      expect(mockSubscribe).toHaveBeenCalledWith(
        'GAME_RESTARTED',
        expect.any(Function)
      )

      // ハンドラを取得して実行
      const gameRestartedHandler = mockSubscribe.mock.calls.find(
        (call) => call[0] === 'GAME_RESTARTED'
      )?.[1]

      act(() => {
        gameRestartedHandler?.()
      })

      // chatStore.reset()とerrorStore.reset()が呼ばれていることを確認
      expect(mockResetChat).toHaveBeenCalled()
      expect(mockResetError).toHaveBeenCalled()
    })
  })
})
