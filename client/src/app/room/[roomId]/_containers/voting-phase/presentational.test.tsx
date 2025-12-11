/**
 * VotingPhasePresentation テスト
 *
 * 投票フェーズのPresentationalコンポーネントテスト
 * TDD: Red Phase - テストを先に書く
 *
 * @see docs/specs/client-tdd/tasks.md - 9.1 VotingPhaseコンポーネント
 */
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { VotingPhasePresentation } from './presentational'
import type { Player } from '@/types/websocket'

describe('VotingPhasePresentation', () => {
  const mockPlayers: Player[] = [
    { playerId: 'player-1', nickName: 'Alice' },
    { playerId: 'player-2', nickName: 'Bob' },
    { playerId: 'player-3', nickName: 'Charlie' },
  ]

  const defaultProps = {
    votablePlayers: mockPlayers,
    hasVoted: false,
    onVote: vi.fn(),
  }

  describe('投票対象プレイヤー一覧表示', () => {
    it('投票対象のプレイヤー一覧が表示される', () => {
      render(<VotingPhasePresentation {...defaultProps} />)

      expect(screen.getByText('Alice')).toBeInTheDocument()
      expect(screen.getByText('Bob')).toBeInTheDocument()
      expect(screen.getByText('Charlie')).toBeInTheDocument()
    })

    it('プレイヤーごとに投票ボタンが表示される', () => {
      render(<VotingPhasePresentation {...defaultProps} />)

      const voteButtons = screen.getAllByRole('button', { name: /投票/ })
      expect(voteButtons).toHaveLength(3)
    })

    it('votablePlayersが空の場合は投票対象がいないメッセージが表示される', () => {
      render(
        <VotingPhasePresentation
          {...defaultProps}
          votablePlayers={[]}
        />
      )

      expect(screen.getByText(/投票対象がいません/)).toBeInTheDocument()
    })
  })

  describe('投票機能', () => {
    it('投票ボタンクリックでonVoteが呼ばれる', async () => {
      const onVote = vi.fn()
      const user = userEvent.setup()

      render(
        <VotingPhasePresentation
          {...defaultProps}
          onVote={onVote}
        />
      )

      const aliceVoteButton = screen.getAllByRole('button', { name: /投票/ })[0]
      await user.click(aliceVoteButton)

      expect(onVote).toHaveBeenCalledWith('player-1')
    })

    it('各プレイヤーの投票ボタンは正しいplayerIdでonVoteを呼ぶ', async () => {
      const onVote = vi.fn()
      const user = userEvent.setup()

      render(
        <VotingPhasePresentation
          {...defaultProps}
          onVote={onVote}
        />
      )

      const voteButtons = screen.getAllByRole('button', { name: /投票/ })
      await user.click(voteButtons[1]) // Bob

      expect(onVote).toHaveBeenCalledWith('player-2')
    })
  })

  describe('投票済み状態', () => {
    it('hasVoted=trueの場合、投票済みメッセージが表示される', () => {
      render(
        <VotingPhasePresentation
          {...defaultProps}
          hasVoted={true}
        />
      )

      expect(screen.getByText(/投票済み/)).toBeInTheDocument()
    })

    it('hasVoted=trueの場合、投票ボタンが無効化される', () => {
      render(
        <VotingPhasePresentation
          {...defaultProps}
          hasVoted={true}
        />
      )

      const voteButtons = screen.getAllByRole('button', { name: /投票/ })
      voteButtons.forEach((button) => {
        expect(button).toBeDisabled()
      })
    })

    it('hasVoted=trueの場合、投票ボタンをクリックしてもonVoteは呼ばれない', async () => {
      const onVote = vi.fn()
      const user = userEvent.setup()

      render(
        <VotingPhasePresentation
          {...defaultProps}
          hasVoted={true}
          onVote={onVote}
        />
      )

      const voteButtons = screen.getAllByRole('button', { name: /投票/ })
      await user.click(voteButtons[0])

      expect(onVote).not.toHaveBeenCalled()
    })

    it('hasVoted=falseの場合、投票ボタンは有効', () => {
      render(
        <VotingPhasePresentation
          {...defaultProps}
          hasVoted={false}
        />
      )

      const voteButtons = screen.getAllByRole('button', { name: /投票/ })
      voteButtons.forEach((button) => {
        expect(button).not.toBeDisabled()
      })
    })
  })

  describe('UI表示', () => {
    it('投票フェーズのタイトルが表示される', () => {
      render(<VotingPhasePresentation {...defaultProps} />)

      expect(screen.getByText(/インサイダー投票/)).toBeInTheDocument()
    })

    it('投票説明テキストが表示される', () => {
      render(<VotingPhasePresentation {...defaultProps} />)

      expect(
        screen.getByText(/インサイダーだと思う人に投票/)
      ).toBeInTheDocument()
    })

    it('data-testid="voting-phase"が設定されている', () => {
      render(<VotingPhasePresentation {...defaultProps} />)

      expect(screen.getByTestId('voting-phase')).toBeInTheDocument()
    })
  })

  describe('アクセシビリティ', () => {
    it('投票リストはlistロールを持つ', () => {
      render(<VotingPhasePresentation {...defaultProps} />)

      expect(screen.getByRole('list')).toBeInTheDocument()
    })

    it('各プレイヤー項目はlistitemロールを持つ', () => {
      render(<VotingPhasePresentation {...defaultProps} />)

      const listItems = screen.getAllByRole('listitem')
      expect(listItems).toHaveLength(3)
    })
  })
})
