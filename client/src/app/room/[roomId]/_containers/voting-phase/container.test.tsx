/**
 * VotingPhaseContainer テスト
 *
 * 投票フェーズのContainerコンポーネントテスト
 * TDD: Red Phase - テストを先に書く
 *
 * @see docs/specs/client-tdd/tasks.md - 9.1 VotingPhaseコンポーネント
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { VotingPhaseContainer } from './container'
import { useGameStore } from '@/stores/gameStore'
import { useUserStore } from '@/stores/userStore'
import type { Player } from '@/types/websocket'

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

describe('VotingPhaseContainer', () => {
  const mockPlayers: Player[] = [
    { playerId: 'player-1', nickName: 'Alice' },
    { playerId: 'player-2', nickName: 'Bob' },
    { playerId: 'player-3', nickName: 'Charlie' },
  ]

  beforeEach(() => {
    vi.clearAllMocks()
    useGameStore.getState().reset()
    useUserStore.getState().reset()
  })

  describe('GameStore連携', () => {
    it('GameStoreのvotablePlayersがPresentationalに渡される', () => {
      useGameStore.getState().setVotablePlayers(mockPlayers)
      useUserStore.getState().setNickName('TestUser')

      render(<VotingPhaseContainer />)

      expect(screen.getByText('Alice')).toBeInTheDocument()
      expect(screen.getByText('Bob')).toBeInTheDocument()
      expect(screen.getByText('Charlie')).toBeInTheDocument()
    })

    it('GameStoreのmyVoteがnullでない場合、hasVoted=trueとなる', () => {
      useGameStore.getState().setVotablePlayers(mockPlayers)
      useGameStore.getState().setMyVote('player-1')
      useUserStore.getState().setNickName('TestUser')

      render(<VotingPhaseContainer />)

      expect(screen.getByText(/投票済み/)).toBeInTheDocument()
    })

    it('GameStoreのmyVoteがnullの場合、hasVoted=falseとなる', () => {
      useGameStore.getState().setVotablePlayers(mockPlayers)
      useUserStore.getState().setNickName('TestUser')

      render(<VotingPhaseContainer />)

      expect(screen.queryByText(/投票済み/)).not.toBeInTheDocument()
    })
  })

  describe('UserStore連携 - 自分除外', () => {
    it('自分自身は投票対象から除外される', () => {
      const playersIncludingSelf: Player[] = [
        ...mockPlayers,
        { playerId: 'self-id', nickName: 'MyName' },
      ]
      useGameStore.getState().setVotablePlayers(playersIncludingSelf)
      useUserStore.getState().setNickName('MyName')

      render(<VotingPhaseContainer />)

      // 自分は表示されない
      expect(screen.queryByText('MyName')).not.toBeInTheDocument()
      // 他のプレイヤーは表示される
      expect(screen.getByText('Alice')).toBeInTheDocument()
      expect(screen.getByText('Bob')).toBeInTheDocument()
      expect(screen.getByText('Charlie')).toBeInTheDocument()
    })
  })

  describe('VOTE_INSIDER送信', () => {
    it('投票ボタンクリックでVOTE_INSIDERメッセージが送信される', async () => {
      const user = userEvent.setup()
      useGameStore.getState().setVotablePlayers(mockPlayers)
      useUserStore.getState().setNickName('TestUser')

      render(<VotingPhaseContainer />)

      const voteButtons = screen.getAllByRole('button', { name: /投票/ })
      await user.click(voteButtons[0])

      expect(mockSend).toHaveBeenCalledWith({
        type: 'VOTE_INSIDER',
        targetPlayerId: 'player-1',
      })
    })
  })

  describe('VOTE_ACCEPTED受信', () => {
    it('VOTE_ACCEPTED受信時にGameStore.setMyVoteが呼ばれる', () => {
      useGameStore.getState().setVotablePlayers(mockPlayers)
      useUserStore.getState().setNickName('TestUser')

      render(<VotingPhaseContainer />)

      // subscribeが呼ばれているか確認
      expect(mockSubscribe).toHaveBeenCalledWith(
        'VOTE_ACCEPTED',
        expect.any(Function)
      )

      // ハンドラを取得して実行
      const voteAcceptedHandler = mockSubscribe.mock.calls.find(
        (call) => call[0] === 'VOTE_ACCEPTED'
      )?.[1]

      act(() => {
        voteAcceptedHandler?.({ type: 'VOTE_ACCEPTED', targetPlayerId: 'player-1' })
      })

      expect(useGameStore.getState().myVote).toBe('player-1')
    })
  })

  describe('二重投票防止', () => {
    it('投票済みの場合、投票ボタンがdisabledになる', () => {
      useGameStore.getState().setVotablePlayers(mockPlayers)
      useGameStore.getState().setMyVote('player-1')
      useUserStore.getState().setNickName('TestUser')

      render(<VotingPhaseContainer />)

      const voteButtons = screen.getAllByRole('button', { name: /投票/ })
      voteButtons.forEach((button) => {
        expect(button).toBeDisabled()
      })
    })

    it('投票済みの場合、投票ボタンクリックしてもsendは呼ばれない', async () => {
      const user = userEvent.setup()
      useGameStore.getState().setVotablePlayers(mockPlayers)
      useGameStore.getState().setMyVote('player-1')
      useUserStore.getState().setNickName('TestUser')

      render(<VotingPhaseContainer />)

      const voteButtons = screen.getAllByRole('button', { name: /投票/ })
      await user.click(voteButtons[0])

      expect(mockSend).not.toHaveBeenCalled()
    })
  })

  describe('WebSocket接続', () => {
    it('マウント時にconnectが呼ばれる', () => {
      useGameStore.getState().setVotablePlayers(mockPlayers)
      useUserStore.getState().setNickName('TestUser')

      render(<VotingPhaseContainer />)

      expect(mockConnect).toHaveBeenCalled()
    })

    it('アンマウント時にunsubscribeが呼ばれる', () => {
      useGameStore.getState().setVotablePlayers(mockPlayers)
      useUserStore.getState().setNickName('TestUser')

      const { unmount } = render(<VotingPhaseContainer />)

      unmount()

      expect(mockUnsubscribe).toHaveBeenCalledWith(
        'VOTE_ACCEPTED',
        expect.any(Function)
      )
    })
  })

  describe('UI統合', () => {
    it('voting-phase要素がレンダリングされる', () => {
      useGameStore.getState().setVotablePlayers(mockPlayers)
      useUserStore.getState().setNickName('TestUser')

      render(<VotingPhaseContainer />)

      expect(screen.getByTestId('voting-phase')).toBeInTheDocument()
    })
  })
})
