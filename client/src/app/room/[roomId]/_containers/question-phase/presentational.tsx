/**
 * QuestionPhasePresentation
 *
 * 質問フェーズのPresentationalコンポーネント
 * - 純粋なUIコンポーネント（propsのみに依存）
 * - Container Componentから呼び出される
 *
 * @see docs/nextjs-basic-principle/part_2_container_presentational_pattern.md
 */

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { QAMessage, AnswerResult } from '@/stores/gameStore'
import type { Role, VotingStartedMessage } from '@/types/websocket'

export interface QuestionPhasePresentationProps {
  qaMessages: QAMessage[]
  correctAnswer: string | null
  lastAnswerResult: AnswerResult | null
  pendingVotingStart: VotingStartedMessage | null
  role: Role
  onAskQuestion: (question: string) => void
  onSubmitAnswer: (answer: string) => void
  onProceedToVoting: () => void
}

/**
 * 質問フェーズのPresentation Component
 */
export function QuestionPhasePresentation({
  qaMessages,
  correctAnswer,
  lastAnswerResult,
  pendingVotingStart,
  role,
  onAskQuestion,
  onSubmitAnswer,
  onProceedToVoting,
}: QuestionPhasePresentationProps) {
  const [questionInput, setQuestionInput] = useState('')
  const [answerInput, setAnswerInput] = useState('')

  const isInsider = role === 'INSIDER'
  const isGameOver = correctAnswer !== null

  const handleAskQuestion = () => {
    if (questionInput.trim() === '') return
    onAskQuestion(questionInput.trim())
    setQuestionInput('')
  }

  const handleSubmitAnswer = () => {
    if (answerInput.trim() === '') return
    onSubmitAnswer(answerInput.trim())
    setAnswerInput('')
  }

  return (
    <div className="space-y-4 w-full max-w-2xl mx-auto">
      {/* インサイダー表示 */}
      {isInsider && (
        <Card className="border-destructive">
          <CardContent className="pt-4">
            <p className="text-center text-destructive font-bold">
              あなたはインサイダーです
            </p>
          </CardContent>
        </Card>
      )}

      {/* 正解表示 */}
      {correctAnswer && (
        <Card data-testid="correct-answer-section" className="border-primary bg-primary/10">
          <CardContent className="pt-4">
            <p className="text-center text-sm text-muted-foreground">正解</p>
            <p className="text-center text-2xl font-bold text-primary">
              {correctAnswer}
            </p>
          </CardContent>
        </Card>
      )}

      {/* フィードバック表示 */}
      {lastAnswerResult !== null && (
        <Card className={lastAnswerResult.correct ? 'border-green-500 bg-green-50' : 'border-red-500 bg-red-50'}>
          <CardContent className="pt-4">
            <p className="text-center text-sm text-muted-foreground mb-1">
              {lastAnswerResult.playerNickName} さんの回答
            </p>
            <p className={`text-center font-bold ${lastAnswerResult.correct ? 'text-green-600' : 'text-red-600'}`}>
              {lastAnswerResult.correct ? '正解！' : '残念、不正解...'}
            </p>
            {/* 正解かつ投票フェーズへの遷移待ちの場合、ボタンを表示 */}
            {lastAnswerResult.correct && pendingVotingStart && (
              <div className="mt-4 text-center">
                <Button onClick={onProceedToVoting} size="lg">
                  投票フェーズへ
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Q&Aメッセージ一覧 */}
      <Card>
        <CardHeader>
          <CardTitle>質問と回答</CardTitle>
        </CardHeader>
        <CardContent>
          {qaMessages.length === 0 ? (
            <p className="text-center text-muted-foreground">
              まだ質問がありません
            </p>
          ) : (
            <div className="space-y-3">
              {qaMessages.map((qa, index) => (
                <div key={index} className="border-b pb-2 last:border-b-0">
                  <div className="flex items-start gap-2">
                    <span className="text-sm font-medium text-muted-foreground">
                      {qa.playerNickName}
                    </span>
                    <span className="text-sm">:</span>
                    <span className="flex-1">{qa.question}</span>
                  </div>
                  <div className="ml-4 mt-1">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-sm font-medium ${
                        qa.answer === 'はい'
                          ? 'bg-green-100 text-green-700'
                          : qa.answer === 'いいえ'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {qa.answer}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* 質問入力フォーム */}
      <Card>
        <CardHeader>
          <CardTitle>質問する</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Input
              placeholder="質問を入力..."
              value={questionInput}
              onChange={(e) => setQuestionInput(e.target.value)}
              disabled={isGameOver}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !isGameOver) {
                  handleAskQuestion()
                }
              }}
            />
            <Button
              onClick={handleAskQuestion}
              disabled={isGameOver || questionInput.trim() === ''}
            >
              質問する
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 回答入力フォーム */}
      <Card>
        <CardHeader>
          <CardTitle>回答する</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Input
              placeholder="回答を入力..."
              value={answerInput}
              onChange={(e) => setAnswerInput(e.target.value)}
              disabled={isGameOver}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !isGameOver) {
                  handleSubmitAnswer()
                }
              }}
            />
            <Button
              onClick={handleSubmitAnswer}
              disabled={isGameOver || answerInput.trim() === ''}
            >
              回答する
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
