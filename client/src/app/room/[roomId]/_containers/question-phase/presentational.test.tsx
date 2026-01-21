/**
 * QuestionPhasePresentation テスト
 *
 * 質問フェーズのPresentationalコンポーネントテスト
 * TDD: Red Phase - テストを先に書く
 *
 * @see docs/specs/client-tdd/tasks.md - 8.1 QuestionPhase
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {
  QuestionPhasePresentation,
  type QuestionPhasePresentationProps,
} from './presentational'
import type { QAMessage } from '@/stores/gameStore'

describe('QuestionPhasePresentation', () => {
  const defaultProps: QuestionPhasePresentationProps = {
    qaMessages: [],
    correctAnswer: null,
    lastAnswerResult: null,
    pendingVotingStart: null,
    role: 'CITIZEN',
    onAskQuestion: vi.fn(),
    onSubmitAnswer: vi.fn(),
    onProceedToVoting: vi.fn(),
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('Q&Aメッセージ一覧表示', () => {
    it('qaMessagesが空の場合、メッセージがないことを示す', () => {
      render(<QuestionPhasePresentation {...defaultProps} qaMessages={[]} />)

      expect(screen.getByText(/まだ質問がありません/)).toBeInTheDocument()
    })

    it('qaMessagesがある場合、Q&Aメッセージ一覧が表示される', () => {
      const qaMessages: QAMessage[] = [
        { question: '赤いですか？', playerNickName: 'プレイヤー1', answer: 'はい' },
        { question: '食べられますか？', playerNickName: 'プレイヤー2', answer: 'はい' },
      ]

      render(<QuestionPhasePresentation {...defaultProps} qaMessages={qaMessages} />)

      expect(screen.getByText('赤いですか？')).toBeInTheDocument()
      expect(screen.getByText('食べられますか？')).toBeInTheDocument()
      expect(screen.getByText('プレイヤー1')).toBeInTheDocument()
      expect(screen.getByText('プレイヤー2')).toBeInTheDocument()
    })

    it('Q&Aメッセージの回答（はい/いいえ/わかりません）が表示される', () => {
      const qaMessages: QAMessage[] = [
        { question: '赤いですか？', playerNickName: 'P1', answer: 'はい' },
        { question: '大きいですか？', playerNickName: 'P2', answer: 'いいえ' },
        { question: '生き物ですか？', playerNickName: 'P3', answer: 'わかりません' },
      ]

      render(<QuestionPhasePresentation {...defaultProps} qaMessages={qaMessages} />)

      // 「はい」「いいえ」「わかりません」がそれぞれ表示される
      expect(screen.getByText('はい')).toBeInTheDocument()
      expect(screen.getByText('いいえ')).toBeInTheDocument()
      expect(screen.getByText('わかりません')).toBeInTheDocument()
    })
  })

  describe('質問入力フォーム', () => {
    it('質問入力欄が表示される', () => {
      render(<QuestionPhasePresentation {...defaultProps} />)

      expect(screen.getByPlaceholderText(/質問を入力/)).toBeInTheDocument()
    })

    it('質問送信ボタンが表示される', () => {
      render(<QuestionPhasePresentation {...defaultProps} />)

      expect(screen.getByRole('button', { name: /質問する/ })).toBeInTheDocument()
    })

    it('質問を入力して送信するとonAskQuestionが呼ばれる', async () => {
      const onAskQuestion = vi.fn()
      render(
        <QuestionPhasePresentation {...defaultProps} onAskQuestion={onAskQuestion} />
      )

      const input = screen.getByPlaceholderText(/質問を入力/)
      const submitButton = screen.getByRole('button', { name: /質問する/ })

      await userEvent.type(input, '赤いですか？')
      await userEvent.click(submitButton)

      expect(onAskQuestion).toHaveBeenCalledWith('赤いですか？')
    })

    it('空の質問では送信できない', async () => {
      const onAskQuestion = vi.fn()
      render(
        <QuestionPhasePresentation {...defaultProps} onAskQuestion={onAskQuestion} />
      )

      const submitButton = screen.getByRole('button', { name: /質問する/ })
      await userEvent.click(submitButton)

      expect(onAskQuestion).not.toHaveBeenCalled()
    })

    it('正解が出た後は質問入力欄が無効化される', () => {
      render(
        <QuestionPhasePresentation {...defaultProps} correctAnswer="りんご" />
      )

      const input = screen.getByPlaceholderText(/質問を入力/)
      expect(input).toBeDisabled()
    })
  })

  describe('回答入力フォーム', () => {
    it('回答入力欄が表示される', () => {
      render(<QuestionPhasePresentation {...defaultProps} />)

      expect(screen.getByPlaceholderText(/回答を入力/)).toBeInTheDocument()
    })

    it('回答送信ボタンが表示される', () => {
      render(<QuestionPhasePresentation {...defaultProps} />)

      expect(screen.getByRole('button', { name: /回答する/ })).toBeInTheDocument()
    })

    it('回答を入力して送信するとonSubmitAnswerが呼ばれる', async () => {
      const onSubmitAnswer = vi.fn()
      render(
        <QuestionPhasePresentation {...defaultProps} onSubmitAnswer={onSubmitAnswer} />
      )

      const input = screen.getByPlaceholderText(/回答を入力/)
      const submitButton = screen.getByRole('button', { name: /回答する/ })

      await userEvent.type(input, 'りんご')
      await userEvent.click(submitButton)

      expect(onSubmitAnswer).toHaveBeenCalledWith('りんご')
    })

    it('空の回答では送信できない', async () => {
      const onSubmitAnswer = vi.fn()
      render(
        <QuestionPhasePresentation {...defaultProps} onSubmitAnswer={onSubmitAnswer} />
      )

      const submitButton = screen.getByRole('button', { name: /回答する/ })
      await userEvent.click(submitButton)

      expect(onSubmitAnswer).not.toHaveBeenCalled()
    })

    it('インサイダーも回答入力欄が有効（回答可能）', () => {
      render(<QuestionPhasePresentation {...defaultProps} role="INSIDER" />)

      const input = screen.getByPlaceholderText(/回答を入力/)
      expect(input).not.toBeDisabled()
    })

    it('正解が出た後は回答入力欄が無効化される', () => {
      render(
        <QuestionPhasePresentation {...defaultProps} correctAnswer="りんご" />
      )

      const input = screen.getByPlaceholderText(/回答を入力/)
      expect(input).toBeDisabled()
    })
  })

  describe('正解/不正解フィードバック表示', () => {
    it('正解の場合、正解メッセージと正解者名が表示される', () => {
      render(
        <QuestionPhasePresentation
          {...defaultProps}
          lastAnswerResult={{
            correct: true,
            playerId: 'player-1',
            playerNickName: 'テストプレイヤー',
            correctAnswer: 'りんご',
          }}
        />
      )

      expect(screen.getByText(/正解/)).toBeInTheDocument()
      expect(screen.getByText(/テストプレイヤー/)).toBeInTheDocument()
    })

    it('不正解の場合、不正解メッセージと回答者名が表示される', () => {
      render(
        <QuestionPhasePresentation
          {...defaultProps}
          lastAnswerResult={{
            correct: false,
            playerId: 'player-2',
            playerNickName: '別のプレイヤー',
          }}
        />
      )

      expect(screen.getByText(/不正解|残念/)).toBeInTheDocument()
      expect(screen.getByText(/別のプレイヤー/)).toBeInTheDocument()
    })

    it('lastAnswerResult=nullの場合、フィードバックは表示されない', () => {
      render(
        <QuestionPhasePresentation {...defaultProps} lastAnswerResult={null} />
      )

      expect(screen.queryByText(/正解！/)).not.toBeInTheDocument()
      expect(screen.queryByText(/不正解|残念/)).not.toBeInTheDocument()
    })
  })

  describe('正解表示', () => {
    it('correctAnswerがある場合、正解が表示される', () => {
      render(
        <QuestionPhasePresentation {...defaultProps} correctAnswer="りんご" />
      )

      expect(screen.getByText('りんご')).toBeInTheDocument()
      expect(screen.getByText(/正解|答え/)).toBeInTheDocument()
    })

    it('correctAnswerがnullの場合、正解は表示されない', () => {
      render(
        <QuestionPhasePresentation {...defaultProps} correctAnswer={null} />
      )

      // 正解セクションがないことを確認
      expect(screen.queryByTestId('correct-answer-section')).not.toBeInTheDocument()
    })
  })

  describe('インサイダー向け表示', () => {
    it('インサイダーには「あなたはインサイダーです」と表示される', () => {
      render(<QuestionPhasePresentation {...defaultProps} role="INSIDER" />)

      expect(screen.getByText('あなたはインサイダーです')).toBeInTheDocument()
    })

    it('インサイダーも回答ボタンが有効（回答可能）', async () => {
      render(<QuestionPhasePresentation {...defaultProps} role="INSIDER" />)

      // 回答入力欄に入力する
      const input = screen.getByPlaceholderText(/回答を入力/)
      await userEvent.type(input, 'りんご')

      // 入力がある状態でインサイダーでも回答ボタンが有効であることを確認
      const answerButton = screen.getByRole('button', { name: /回答する/ })
      expect(answerButton).not.toBeDisabled()
    })

    it('インサイダーに「回答できません」のメッセージは表示されない', () => {
      render(<QuestionPhasePresentation {...defaultProps} role="INSIDER" />)

      expect(screen.queryByText(/インサイダーは回答できません/)).not.toBeInTheDocument()
      expect(screen.queryByText(/回答はできません/)).not.toBeInTheDocument()
    })
  })
})
