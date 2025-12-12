'use client'

/**
 * QuestionPhaseContainer
 *
 * 質問フェーズのContainerコンポーネント
 * - "use client" ディレクティブによりClient Componentとして動作
 * - useGameStoreでqaMessages, role, correctAnswerを取得
 * - useWebSocketでメッセージ送受信
 * - LLM_ANSWER受信時: GameStore.addQAMessage
 * - ANSWER_RESULT受信時: フィードバック更新、正解ならGameStore.setCorrectAnswer
 *
 * @see docs/nextjs-basic-principle/part_2_container_presentational_pattern.md
 */

import { useCallback, useEffect } from 'react'
import { QuestionPhasePresentation } from './presentational'
import { useWebSocket } from '@/components/providers/websocket-provider'
import { useGameStore, type QAMessage } from '@/stores/gameStore'
import type { LLMAnswerMessage, AnswerResultMessage, ServerMessage } from '@/types/websocket'

/**
 * 質問フェーズのContainer Component
 */
export function QuestionPhaseContainer() {
  const { connect, send, subscribe, unsubscribe } = useWebSocket()
  const {
    qaMessages,
    role,
    correctAnswer,
    lastAnswerResult,
    pendingVotingStart,
    addQAMessage,
    setCorrectAnswer,
    setLastAnswerResult,
    proceedToVoting,
  } = useGameStore()

  // WebSocket接続を確保
  useEffect(() => {
    connect()
  }, [connect])

  // LLM_ANSWERメッセージハンドラ
  useEffect(() => {
    const handleLLMAnswer = (message: ServerMessage) => {
      const llmAnswer = message as LLMAnswerMessage
      const qaMessage: QAMessage = {
        question: llmAnswer.question,
        playerNickName: llmAnswer.playerNickName,
        answer: llmAnswer.answer,
      }
      addQAMessage(qaMessage)
    }

    subscribe('LLM_ANSWER', handleLLMAnswer)
    return () => {
      unsubscribe('LLM_ANSWER', handleLLMAnswer)
    }
  }, [subscribe, unsubscribe, addQAMessage])

  // ANSWER_RESULTメッセージハンドラ
  useEffect(() => {
    const handleAnswerResult = (message: ServerMessage) => {
      const answerResult = message as AnswerResultMessage
      // gameStoreにlastAnswerResultを保存
      setLastAnswerResult({
        correct: answerResult.correct,
        playerId: answerResult.playerId,
        playerNickName: answerResult.playerNickName,
        correctAnswer: answerResult.correctAnswer,
      })
      if (answerResult.correct && answerResult.correctAnswer) {
        setCorrectAnswer(answerResult.correctAnswer)
      }
    }

    subscribe('ANSWER_RESULT', handleAnswerResult)
    return () => {
      unsubscribe('ANSWER_RESULT', handleAnswerResult)
    }
  }, [subscribe, unsubscribe, setCorrectAnswer, setLastAnswerResult])

  // 質問送信
  const handleAskQuestion = useCallback(
    (question: string) => {
      send({
        type: 'ASK_QUESTION',
        question,
      })
    },
    [send]
  )

  // 回答送信
  const handleSubmitAnswer = useCallback(
    (answer: string) => {
      send({
        type: 'SUBMIT_ANSWER',
        answer,
      })
    },
    [send]
  )

  // roleがnullの場合は表示しない
  if (!role || role === 'NONE') {
    return null
  }

  return (
    <QuestionPhasePresentation
      qaMessages={qaMessages}
      correctAnswer={correctAnswer}
      lastAnswerResult={lastAnswerResult}
      pendingVotingStart={pendingVotingStart}
      role={role}
      onAskQuestion={handleAskQuestion}
      onSubmitAnswer={handleSubmitAnswer}
      onProceedToVoting={proceedToVoting}
    />
  )
}
