/**
 * QuestionPhaseContainer テスト
 *
 * 質問フェーズのContainerコンポーネントテスト
 * TDD: Red Phase - テストを先に書く
 *
 * @see docs/specs/client-tdd/tasks.md - 8.1 QuestionPhase
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Server } from 'mock-socket'
import { QuestionPhaseContainer } from './container'
import { useGameStore } from '@/stores/gameStore'
import { useConnectionStore } from '@/stores/connectionStore'
import { WebSocketProvider } from '@/components/providers/websocket-provider'
import type { ReactNode } from 'react'

const TEST_URL = 'ws://localhost:8080'

describe('QuestionPhaseContainer', () => {
  let mockServer: Server

  const wrapper = ({ children }: { children: ReactNode }) => (
    <WebSocketProvider url={TEST_URL}>{children}</WebSocketProvider>
  )

  beforeEach(() => {
    // Reset stores
    useGameStore.getState().reset()
    useConnectionStore.getState().reset()

    // Setup mock server
    mockServer = new Server(TEST_URL)
  })

  afterEach(() => {
    mockServer.close()
    vi.clearAllTimers()
    vi.useRealTimers()
  })

  describe('GameStore連携', () => {
    it('GameStoreのqaMessagesが表示される', async () => {
      useGameStore.getState().setRole('CITIZEN')
      useGameStore.getState().setPhase('QUESTIONING')
      useGameStore.getState().addQAMessage({
        question: '赤いですか？',
        playerNickName: 'プレイヤー1',
        answer: 'はい',
      })

      render(<QuestionPhaseContainer />, { wrapper })

      await waitFor(() => {
        expect(screen.getByText('赤いですか？')).toBeInTheDocument()
        expect(screen.getByText('プレイヤー1')).toBeInTheDocument()
        expect(screen.getByText('はい')).toBeInTheDocument()
      })
    })

    it('GameStoreのroleが反映される（市民）', async () => {
      useGameStore.getState().setRole('CITIZEN')
      useGameStore.getState().setPhase('QUESTIONING')

      render(<QuestionPhaseContainer />, { wrapper })

      // 市民は回答入力欄が有効
      await waitFor(() => {
        const answerInput = screen.getByPlaceholderText(/回答を入力/)
        expect(answerInput).not.toBeDisabled()
      })
    })

    it('GameStoreのroleが反映される（インサイダー）', async () => {
      useGameStore.getState().setRole('INSIDER')
      useGameStore.getState().setPhase('QUESTIONING')

      render(<QuestionPhaseContainer />, { wrapper })

      // インサイダーも回答入力欄が有効（回答可能）
      await waitFor(() => {
        const answerInput = screen.getByPlaceholderText(/回答を入力/)
        expect(answerInput).not.toBeDisabled()
      })
    })

    it('GameStoreのcorrectAnswerが表示される', async () => {
      useGameStore.getState().setRole('CITIZEN')
      useGameStore.getState().setPhase('QUESTIONING')
      useGameStore.getState().setCorrectAnswer('りんご')

      render(<QuestionPhaseContainer />, { wrapper })

      await waitFor(() => {
        expect(screen.getByText('りんご')).toBeInTheDocument()
      })
    })
  })

  describe('ASK_QUESTION送信', () => {
    it('質問を入力して送信するとASK_QUESTIONメッセージが送信される', async () => {
      useGameStore.getState().setRole('CITIZEN')
      useGameStore.getState().setPhase('QUESTIONING')

      const messageReceived = vi.fn()
      mockServer.on('connection', (socket) => {
        socket.on('message', (data) => {
          const message = JSON.parse(data as string)
          messageReceived(message)
        })
      })

      render(<QuestionPhaseContainer />, { wrapper })

      await waitFor(() => {
        expect(screen.getByPlaceholderText(/質問を入力/)).toBeInTheDocument()
      })

      const input = screen.getByPlaceholderText(/質問を入力/)
      const submitButton = screen.getByRole('button', { name: /質問する/ })

      await userEvent.type(input, '赤いですか？')
      await userEvent.click(submitButton)

      await waitFor(() => {
        expect(messageReceived).toHaveBeenCalledWith({
          type: 'ASK_QUESTION',
          question: '赤いですか？',
        })
      })
    })
  })

  describe('SUBMIT_ANSWER送信', () => {
    it('回答を入力して送信するとSUBMIT_ANSWERメッセージが送信される', async () => {
      useGameStore.getState().setRole('CITIZEN')
      useGameStore.getState().setPhase('QUESTIONING')

      const messageReceived = vi.fn()
      mockServer.on('connection', (socket) => {
        socket.on('message', (data) => {
          const message = JSON.parse(data as string)
          messageReceived(message)
        })
      })

      render(<QuestionPhaseContainer />, { wrapper })

      await waitFor(() => {
        expect(screen.getByPlaceholderText(/回答を入力/)).toBeInTheDocument()
      })

      const input = screen.getByPlaceholderText(/回答を入力/)
      const submitButton = screen.getByRole('button', { name: /回答する/ })

      await userEvent.type(input, 'りんご')
      await userEvent.click(submitButton)

      await waitFor(() => {
        expect(messageReceived).toHaveBeenCalledWith({
          type: 'SUBMIT_ANSWER',
          answer: 'りんご',
        })
      })
    })
  })

  describe('LLM_ANSWER受信', () => {
    it('LLM_ANSWERを受信するとqaMessagesが更新される', async () => {
      useGameStore.getState().setRole('CITIZEN')
      useGameStore.getState().setPhase('QUESTIONING')

      mockServer.on('connection', (socket) => {
        // 接続後にLLM_ANSWERを送信
        setTimeout(() => {
          socket.send(
            JSON.stringify({
              type: 'LLM_ANSWER',
              question: '赤いですか？',
              playerNickName: 'プレイヤー1',
              answer: 'はい',
            })
          )
        }, 100)
      })

      render(<QuestionPhaseContainer />, { wrapper })

      await waitFor(
        () => {
          expect(screen.getByText('赤いですか？')).toBeInTheDocument()
          expect(screen.getByText('プレイヤー1')).toBeInTheDocument()
          expect(screen.getByText('はい')).toBeInTheDocument()
        },
        { timeout: 3000 }
      )
    })
  })

  describe('ANSWER_RESULT受信', () => {
    it('ANSWER_RESULT（正解）を受信するとsetLastAnswerResultが呼ばれる', async () => {
      useGameStore.getState().setRole('CITIZEN')
      useGameStore.getState().setPhase('QUESTIONING')

      mockServer.on('connection', (socket) => {
        setTimeout(() => {
          socket.send(
            JSON.stringify({
              type: 'ANSWER_RESULT',
              correct: true,
              playerId: 'player1',
              playerNickName: 'プレイヤー1',
              correctAnswer: 'りんご',
            })
          )
        }, 100)
      })

      render(<QuestionPhaseContainer />, { wrapper })

      await waitFor(
        () => {
          const lastResult = useGameStore.getState().lastAnswerResult
          expect(lastResult).not.toBeNull()
          expect(lastResult?.correct).toBe(true)
          expect(lastResult?.playerNickName).toBe('プレイヤー1')
          expect(lastResult?.correctAnswer).toBe('りんご')
        },
        { timeout: 3000 }
      )
    })

    it('ANSWER_RESULT（正解）を受信するとフィードバックが表示される', async () => {
      useGameStore.getState().setRole('CITIZEN')
      useGameStore.getState().setPhase('QUESTIONING')

      mockServer.on('connection', (socket) => {
        setTimeout(() => {
          socket.send(
            JSON.stringify({
              type: 'ANSWER_RESULT',
              correct: true,
              playerId: 'player1',
              playerNickName: 'プレイヤー1',
              correctAnswer: 'りんご',
            })
          )
        }, 100)
      })

      render(<QuestionPhaseContainer />, { wrapper })

      // 正解フィードバック「正解！」または正解表示「りんご」が表示される
      await waitFor(
        () => {
          expect(screen.getByText('りんご')).toBeInTheDocument()
        },
        { timeout: 3000 }
      )
    })

    it('ANSWER_RESULT（不正解）を受信するとフィードバックが表示される', async () => {
      useGameStore.getState().setRole('CITIZEN')
      useGameStore.getState().setPhase('QUESTIONING')

      mockServer.on('connection', (socket) => {
        setTimeout(() => {
          socket.send(
            JSON.stringify({
              type: 'ANSWER_RESULT',
              correct: false,
              playerId: 'player1',
              playerNickName: 'プレイヤー1',
            })
          )
        }, 100)
      })

      render(<QuestionPhaseContainer />, { wrapper })

      await waitFor(
        () => {
          expect(screen.getByText(/残念|不正解/)).toBeInTheDocument()
        },
        { timeout: 3000 }
      )
    })

    it('ANSWER_RESULT（正解）を受信するとcorrectAnswerがStoreに保存される', async () => {
      useGameStore.getState().setRole('CITIZEN')
      useGameStore.getState().setPhase('QUESTIONING')

      mockServer.on('connection', (socket) => {
        setTimeout(() => {
          socket.send(
            JSON.stringify({
              type: 'ANSWER_RESULT',
              correct: true,
              playerId: 'player1',
              playerNickName: 'プレイヤー1',
              correctAnswer: 'りんご',
            })
          )
        }, 100)
      })

      render(<QuestionPhaseContainer />, { wrapper })

      await waitFor(
        () => {
          expect(useGameStore.getState().correctAnswer).toBe('りんご')
        },
        { timeout: 3000 }
      )
    })
  })

  describe('投票フェーズへボタン', () => {
    it('正解かつpendingVotingStartがある場合、「投票フェーズへ」ボタンが表示される', async () => {
      useGameStore.getState().setRole('CITIZEN')
      useGameStore.getState().setPhase('QUESTIONING')
      useGameStore.getState().setLastAnswerResult({
        correct: true,
        playerId: 'player1',
        playerNickName: 'プレイヤー1',
        correctAnswer: 'りんご',
      })
      useGameStore.getState().setPendingVotingStart({
        type: 'VOTING_STARTED',
        timeLimit: 60,
        votablePlayers: [],
      })

      render(<QuestionPhaseContainer />, { wrapper })

      await waitFor(() => {
        expect(screen.getByRole('button', { name: /投票フェーズへ/ })).toBeInTheDocument()
      })
    })

    it('「投票フェーズへ」ボタンをクリックするとproceedToVotingが呼ばれる', async () => {
      useGameStore.getState().setRole('CITIZEN')
      useGameStore.getState().setPhase('QUESTIONING')
      useGameStore.getState().setLastAnswerResult({
        correct: true,
        playerId: 'player1',
        playerNickName: 'プレイヤー1',
        correctAnswer: 'りんご',
      })
      useGameStore.getState().setPendingVotingStart({
        type: 'VOTING_STARTED',
        timeLimit: 60,
        votablePlayers: [
          { playerId: 'p1', nickName: 'Player1', isHost: true },
        ],
      })

      render(<QuestionPhaseContainer />, { wrapper })

      const button = await screen.findByRole('button', { name: /投票フェーズへ/ })
      await userEvent.click(button)

      // proceedToVotingが呼ばれるとphaseがVOTINGになる
      await waitFor(() => {
        expect(useGameStore.getState().phase).toBe('VOTING')
      })
    })
  })
})
