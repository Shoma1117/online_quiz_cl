/**
 * ResultScreenContainer テスト
 *
 * 結果表示画面のContainerコンポーネントテスト
 * TDD: Red Phase - テストを先に書く
 *
 * @see docs/specs/client-tdd/tasks.md - 10.1 ResultScreenコンポーネント
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ResultScreenContainer } from './container'
import { useGameStore, type GameResult } from '@/stores/gameStore'
import { useRoomStore } from '@/stores/roomStore'
import { useChatStore } from '@/stores/chatStore'
import { useErrorStore } from '@/stores/errorStore'

// next/navigation モック
const mockPush = vi.fn()
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}))

// WebSocket providerモック
const mockSend = vi.fn()
const mockSubscribe = vi.fn()
const mockUnsubscribe = vi.fn()
const mockConnect = vi.fn()

vi.mock('@/components/providers/websocket-provider', () => ({
  useWebSocket: () => ({
    send: mockSend,
    subscribe: mockSubscribe,
    unsubscribe: mockUnsubscribe,
    connect: mockConnect,
  }),
}))

describe('ResultScreenContainer', () => {
  const mockResult: GameResult = {
    reason: 'VOTING_COMPLETED',
    insiderId: 'player-1',
    insiderNickName: 'Alice',
    insiderCaught: true,
    winnerTeam: 'CITIZEN',
    correctAnswer: 'りんご',
  }

  // 投票結果（ID形式）- GameStoreに格納される形式
  const mockVotes: Record<string, string[]> = {
    'player-1': ['player-2', 'player-3'],
    'player-2': ['player-4'],
  }

  // プレイヤーリスト（IDとニックネームのマッピング）
  const mockPlayers = [
    { playerId: 'player-1', nickName: 'Alice' },
    { playerId: 'player-2', nickName: 'Bob' },
    { playerId: 'player-3', nickName: 'Charlie' },
    { playerId: 'player-4', nickName: 'David' },
  ]

  beforeEach(() => {
    vi.clearAllMocks()
    useGameStore.getState().reset()
    useRoomStore.getState().reset()
    useChatStore.getState().reset()
    useErrorStore.getState().reset()
  })

  describe('GameStore連携', () => {
    it('GameStoreのresultがPresentationalに渡される', () => {
      useGameStore.getState().setResult(mockResult)
      // votesなしでテスト（インサイダー名の重複を避ける）

      render(<ResultScreenContainer />)

      expect(screen.getByText(/市民チームの勝利/)).toBeInTheDocument()
      expect(screen.getByText('Alice')).toBeInTheDocument() // インサイダー名
      expect(screen.getByText(/りんご/)).toBeInTheDocument()
    })

    it('GameStoreのvotesがPresentationalに渡される', () => {
      useGameStore.getState().setResult(mockResult)
      useGameStore.getState().setVotes(mockVotes)
      useGameStore.getState().setVotablePlayers(mockPlayers)

      render(<ResultScreenContainer />)

      expect(screen.getByText(/投票結果/)).toBeInTheDocument()
    })

    it('GameStoreのvotesがnullの場合、投票結果が表示されない', () => {
      useGameStore.getState().setResult(mockResult)
      // votes設定しない（null）

      render(<ResultScreenContainer />)

      expect(screen.queryByText(/投票結果/)).not.toBeInTheDocument()
    })

    it('投票結果のプレイヤーIDがニックネームに変換されて表示される', () => {
      useGameStore.getState().setResult(mockResult)
      useGameStore.getState().setVotes(mockVotes)
      useGameStore.getState().setVotablePlayers(mockPlayers)

      render(<ResultScreenContainer />)

      // 投票結果セクションでニックネームが表示される
      // Alice: インサイダー名（1箇所）+ 投票対象（1箇所）= 2箇所
      const aliceElements = screen.getAllByText('Alice')
      expect(aliceElements.length).toBeGreaterThanOrEqual(2)

      // Bob: 投票対象として1箇所
      expect(screen.getByText('Bob')).toBeInTheDocument()

      // IDが直接表示されていないことを確認（投票結果セクション内）
      expect(screen.queryByText('player-1')).not.toBeInTheDocument()
      expect(screen.queryByText('player-2')).not.toBeInTheDocument()
    })

    it('プレイヤーリストにないIDはそのまま表示される（フォールバック）', () => {
      useGameStore.getState().setResult(mockResult)
      useGameStore.getState().setVotes({ 'unknown-player': ['player-2'] })
      useGameStore.getState().setVotablePlayers(mockPlayers)

      render(<ResultScreenContainer />)

      // 未知のIDはそのまま表示される
      expect(screen.getByText('unknown-player')).toBeInTheDocument()
      // 投票者は得票数としてのみ表示（名前は表示されない）
      expect(screen.getByText('1票')).toBeInTheDocument()
    })
  })

  describe('RoomStore連携', () => {
    it('RoomStoreのisHost=trueの場合、再戦ボタンが表示される', () => {
      useGameStore.getState().setResult(mockResult)
      useRoomStore.getState().setIsHost(true)

      render(<ResultScreenContainer />)

      expect(screen.getByRole('button', { name: /再戦/ })).toBeInTheDocument()
    })

    it('RoomStoreのisHost=falseの場合、再戦ボタンが非表示', () => {
      useGameStore.getState().setResult(mockResult)
      useRoomStore.getState().setIsHost(false)

      render(<ResultScreenContainer />)

      expect(screen.queryByRole('button', { name: /再戦/ })).not.toBeInTheDocument()
    })
  })

  describe('RESTART_GAME送信', () => {
    it('再戦ボタンクリックでRESTART_GAMEメッセージが送信される', async () => {
      const user = userEvent.setup()
      useGameStore.getState().setResult(mockResult)
      useRoomStore.getState().setIsHost(true)

      render(<ResultScreenContainer />)

      await user.click(screen.getByRole('button', { name: /再戦/ }))

      expect(mockSend).toHaveBeenCalledWith({
        type: 'RESTART_GAME',
      })
    })
  })

  describe('LEAVE_ROOM送信', () => {
    it('ロビーに戻るボタンクリックでLEAVE_ROOMメッセージが送信される', async () => {
      const user = userEvent.setup()
      useGameStore.getState().setResult(mockResult)

      render(<ResultScreenContainer />)

      await user.click(screen.getByRole('button', { name: /ロビー/ }))

      expect(mockSend).toHaveBeenCalledWith({
        type: 'LEAVE_ROOM',
      })
    })
  })

  describe('ロビー遷移', () => {
    it('LEFT_ROOM受信時に/lobbyに遷移する', () => {
      useGameStore.getState().setResult(mockResult)

      render(<ResultScreenContainer />)

      // subscribeが呼ばれているか確認
      expect(mockSubscribe).toHaveBeenCalledWith(
        'LEFT_ROOM',
        expect.any(Function)
      )

      // ハンドラを取得して実行
      const leftRoomHandler = mockSubscribe.mock.calls.find(
        (call) => call[0] === 'LEFT_ROOM'
      )?.[1]

      act(() => {
        leftRoomHandler?.({ type: 'LEFT_ROOM' })
      })

      expect(mockPush).toHaveBeenCalledWith('/lobby')
    })

    it('LEFT_ROOM受信時に全てのストアがリセットされる', () => {
      // ストアにデータを設定
      useGameStore.getState().setResult(mockResult)
      useGameStore.getState().setPhase('RESULTS')
      useRoomStore.getState().setPlayers(mockPlayers)
      useChatStore.getState().addMessage('テスト', 'チャットメッセージ')
      useErrorStore.getState().showError('テストエラー')

      render(<ResultScreenContainer />)

      // ハンドラを取得して実行
      const leftRoomHandler = mockSubscribe.mock.calls.find(
        (call) => call[0] === 'LEFT_ROOM'
      )?.[1]

      act(() => {
        leftRoomHandler?.({ type: 'LEFT_ROOM' })
      })

      // 全てのストアがリセットされていることを確認
      expect(useChatStore.getState().messages).toHaveLength(0)
      expect(useGameStore.getState().phase).toBe('WAITING')
      expect(useRoomStore.getState().players).toHaveLength(0)
      expect(useErrorStore.getState().toasts).toHaveLength(0)
    })
  })

  describe('WebSocket接続', () => {
    it('マウント時にconnectが呼ばれる', () => {
      useGameStore.getState().setResult(mockResult)

      render(<ResultScreenContainer />)

      expect(mockConnect).toHaveBeenCalled()
    })

    it('アンマウント時にunsubscribeが呼ばれる', () => {
      useGameStore.getState().setResult(mockResult)

      const { unmount } = render(<ResultScreenContainer />)

      unmount()

      expect(mockUnsubscribe).toHaveBeenCalledWith(
        'LEFT_ROOM',
        expect.any(Function)
      )
    })
  })

  describe('UI統合', () => {
    it('result-screen要素がレンダリングされる', () => {
      useGameStore.getState().setResult(mockResult)

      render(<ResultScreenContainer />)

      expect(screen.getByTestId('result-screen')).toBeInTheDocument()
    })
  })

  describe('resultがnullの場合', () => {
    it('ローディング状態が表示される', () => {
      // resultを設定しない

      render(<ResultScreenContainer />)

      expect(screen.getByText(/読み込み中/)).toBeInTheDocument()
    })
  })
})
