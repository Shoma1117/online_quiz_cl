/**
 * ResultScreenPresentation テスト
 *
 * 結果表示画面のPresentationalコンポーネントテスト
 * TDD: Red Phase - テストを先に書く
 *
 * @see docs/specs/client-tdd/tasks.md - 10.1 ResultScreenコンポーネント
 */
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ResultScreenPresentation } from './presentational'
import type { WinnerTeam } from '@/types/websocket'

describe('ResultScreenPresentation', () => {
  const defaultProps = {
    winner: 'CITIZEN' as WinnerTeam,
    insiderNickName: 'Alice',
    votes: {
      'player-1': ['player-2', 'player-3'],
      'player-2': ['player-4'],
    },
    correctAnswer: 'りんご',
    isHost: false,
    onRestart: vi.fn(),
    onLeave: vi.fn(),
  }

  describe('勝利チーム表示', () => {
    it('winner="CITIZEN"の場合、市民チームの勝利が表示される', () => {
      render(<ResultScreenPresentation {...defaultProps} winner="CITIZEN" />)

      expect(screen.getByText(/市民チームの勝利/)).toBeInTheDocument()
    })

    it('winner="INSIDER"の場合、インサイダーの勝利が表示される', () => {
      render(<ResultScreenPresentation {...defaultProps} winner="INSIDER" />)

      expect(screen.getByText(/インサイダーの勝利/)).toBeInTheDocument()
    })
  })

  describe('インサイダー公開', () => {
    it('インサイダーのニックネームが表示される', () => {
      render(<ResultScreenPresentation {...defaultProps} insiderNickName="Alice" />)

      expect(screen.getByText(/Alice/)).toBeInTheDocument()
    })

    it('インサイダー公開セクションにラベルが表示される', () => {
      render(<ResultScreenPresentation {...defaultProps} />)

      expect(screen.getByText(/インサイダー/)).toBeInTheDocument()
    })
  })

  describe('投票結果表示', () => {
    it('投票結果が表示される', () => {
      const votes = {
        'player-1': ['Bob', 'Charlie'],
        'player-2': ['David'],
      }
      render(<ResultScreenPresentation {...defaultProps} votes={votes} />)

      expect(screen.getByText(/投票結果/)).toBeInTheDocument()
    })

    it('各プレイヤーの得票数が表示される', () => {
      const votes = {
        'player-1': ['Bob', 'Charlie'],
      }
      render(<ResultScreenPresentation {...defaultProps} votes={votes} />)

      // 2票獲得したことが表示される
      expect(screen.getByText(/2票/)).toBeInTheDocument()
    })

    it('votes=nullの場合、投票結果セクションが非表示', () => {
      render(<ResultScreenPresentation {...defaultProps} votes={null} />)

      expect(screen.queryByText(/投票結果/)).not.toBeInTheDocument()
    })

    it('votes={}（空オブジェクト）の場合、投票結果セクションは表示されるが項目なし', () => {
      render(<ResultScreenPresentation {...defaultProps} votes={{}} />)

      // セクションは表示される
      expect(screen.getByText(/投票結果/)).toBeInTheDocument()
      // 投票項目がないことを確認（リストが空）
      expect(screen.queryByRole('listitem')).not.toBeInTheDocument()
    })
  })

  describe('正解表示', () => {
    it('正解が表示される', () => {
      render(<ResultScreenPresentation {...defaultProps} correctAnswer="りんご" />)

      expect(screen.getByText(/りんご/)).toBeInTheDocument()
    })

    it('正解セクションにラベルが表示される', () => {
      render(<ResultScreenPresentation {...defaultProps} />)

      expect(screen.getByText(/正解/)).toBeInTheDocument()
    })
  })

  describe('再戦ボタン', () => {
    it('isHost=trueの場合、再戦ボタンが表示される', () => {
      render(<ResultScreenPresentation {...defaultProps} isHost={true} />)

      expect(screen.getByRole('button', { name: /再戦/ })).toBeInTheDocument()
    })

    it('isHost=falseの場合、再戦ボタンが非表示', () => {
      render(<ResultScreenPresentation {...defaultProps} isHost={false} />)

      expect(screen.queryByRole('button', { name: /再戦/ })).not.toBeInTheDocument()
    })

    it('再戦ボタンクリックでonRestartが呼ばれる', async () => {
      const onRestart = vi.fn()
      const user = userEvent.setup()

      render(
        <ResultScreenPresentation {...defaultProps} isHost={true} onRestart={onRestart} />
      )

      await user.click(screen.getByRole('button', { name: /再戦/ }))

      expect(onRestart).toHaveBeenCalledTimes(1)
    })
  })

  describe('ロビーに戻るボタン', () => {
    it('ロビーに戻るボタンが常に表示される', () => {
      render(<ResultScreenPresentation {...defaultProps} />)

      expect(screen.getByRole('button', { name: /ロビー/ })).toBeInTheDocument()
    })

    it('ロビーボタンクリックでonLeaveが呼ばれる', async () => {
      const onLeave = vi.fn()
      const user = userEvent.setup()

      render(<ResultScreenPresentation {...defaultProps} onLeave={onLeave} />)

      await user.click(screen.getByRole('button', { name: /ロビー/ }))

      expect(onLeave).toHaveBeenCalledTimes(1)
    })
  })

  describe('UI表示', () => {
    it('data-testid="result-screen"が設定されている', () => {
      render(<ResultScreenPresentation {...defaultProps} />)

      expect(screen.getByTestId('result-screen')).toBeInTheDocument()
    })

    it('結果画面のタイトルが表示される', () => {
      render(<ResultScreenPresentation {...defaultProps} />)

      expect(screen.getByText(/ゲーム結果/)).toBeInTheDocument()
    })
  })
})
