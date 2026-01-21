/**
 * QuestionPhasePresentation
 *
 * 質問フェーズのPresentationalコンポーネント
 * - 純粋なUIコンポーネント（propsのみに依存）
 * - Container Componentから呼び出される
 * - NEON NOIR デザインシステム適用
 *
 * @see docs/nextjs-basic-principle/part_2_container_presentational_pattern.md
 * @see docs/specs/frontend-redesign/design-spec.md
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
      {/* インサイダー表示 - T064: マゼンタボーダー＆グロー */}
      {isInsider && (
        <Card className="border-neon-magenta/50 bg-bg-surface/80 backdrop-blur-md shadow-[0_0_20px_var(--glow-magenta)] animate-neon-pulse">
          <CardContent className="pt-4">
            <p className="text-center text-neon-magenta font-bold font-display text-lg text-glow-magenta">
              あなたはインサイダーです
            </p>
          </CardContent>
        </Card>
      )}

      {/* 正解表示 - T065: ライム/サクセスグロー */}
      {correctAnswer && (
        <Card
          data-testid="correct-answer-section"
          className="border-neon-lime/50 bg-bg-surface/80 backdrop-blur-md shadow-[0_0_25px_var(--glow-lime)]"
        >
          <CardContent className="pt-4">
            <p className="text-center text-sm text-text-secondary">正解</p>
            <p className="text-center text-2xl font-bold text-neon-lime font-display text-glow-lime">
              {correctAnswer}
            </p>
          </CardContent>
        </Card>
      )}

      {/* フィードバック表示 - T068: success/errorグロー */}
      {lastAnswerResult !== null && (
        <Card
          className={`backdrop-blur-md ${
            lastAnswerResult.correct
              ? 'border-neon-lime/50 bg-bg-surface/80 shadow-[0_0_20px_var(--glow-lime)]'
              : 'border-neon-red/50 bg-bg-surface/80 shadow-[0_0_20px_var(--glow-red)]'
          }`}
        >
          <CardContent className="pt-4">
            <p className="text-center text-sm text-text-secondary mb-1">
              {lastAnswerResult.playerNickName} さんの回答
            </p>
            <p
              className={`text-center font-bold font-display text-lg ${
                lastAnswerResult.correct
                  ? 'text-neon-lime text-glow-lime'
                  : 'text-neon-red text-glow-red'
              }`}
            >
              {lastAnswerResult.correct ? '正解！' : '残念、不正解...'}
            </p>
            {/* 正解かつ投票フェーズへの遷移待ちの場合、ボタンを表示 */}
            {lastAnswerResult.correct && pendingVotingStart && (
              <div className="mt-4 text-center">
                <Button
                  onClick={onProceedToVoting}
                  size="lg"
                  className="bg-neon-cyan text-bg-deep font-semibold shadow-[0_0_15px_var(--glow-cyan)] hover:shadow-[0_0_25px_var(--glow-cyan),0_0_50px_var(--glow-cyan)] hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
                >
                  投票フェーズへ
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Q&Aメッセージ一覧 - T066: ダークバブルスタイリング */}
      <Card className="bg-bg-surface/80 backdrop-blur-md border-white/10">
        <CardHeader>
          <CardTitle className="font-display text-text-primary">質問と回答</CardTitle>
        </CardHeader>
        <CardContent>
          {qaMessages.length === 0 ? (
            <p className="text-center text-text-muted">
              まだ質問がありません
            </p>
          ) : (
            <div className="space-y-3">
              {qaMessages.map((qa, index) => (
                <div
                  key={index}
                  className="bg-bg-elevated/60 rounded-lg p-3 border border-white/5"
                >
                  <div className="flex items-start gap-2">
                    <span className="text-sm font-medium text-neon-cyan">
                      {qa.playerNickName}
                    </span>
                    <span className="text-sm text-text-muted">:</span>
                    <span className="flex-1 text-text-primary">{qa.question}</span>
                  </div>
                  {/* T067: 回答バッジをネオンカラーに */}
                  <div className="ml-4 mt-2">
                    <span
                      className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${
                        qa.answer === 'はい'
                          ? 'bg-neon-lime/20 text-neon-lime border border-neon-lime/30 shadow-[0_0_10px_var(--glow-lime)]'
                          : qa.answer === 'いいえ'
                            ? 'bg-neon-red/20 text-neon-red border border-neon-red/30 shadow-[0_0_10px_var(--glow-red)]'
                            : 'bg-bg-elevated text-text-muted border border-white/10'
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

      {/* 質問入力フォーム - T069: ダーク/ネオンスタイル */}
      <Card className="bg-bg-surface/80 backdrop-blur-md border-white/10">
        <CardHeader>
          <CardTitle className="font-display text-text-primary">質問する</CardTitle>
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
              className="bg-bg-elevated border-white/10 text-text-primary placeholder:text-text-muted focus:border-neon-cyan focus:ring-2 focus:ring-neon-cyan/20 focus:shadow-[0_0_10px_var(--glow-cyan)] transition-all duration-200"
            />
            <Button
              onClick={handleAskQuestion}
              disabled={isGameOver || questionInput.trim() === ''}
              className="bg-neon-cyan text-bg-deep font-semibold shadow-[0_0_10px_var(--glow-cyan)] hover:shadow-[0_0_20px_var(--glow-cyan),0_0_40px_var(--glow-cyan)] hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 disabled:opacity-50 disabled:hover:scale-100 disabled:hover:shadow-[0_0_10px_var(--glow-cyan)]"
            >
              質問する
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 回答入力フォーム - T069: ダーク/ネオンスタイル */}
      <Card className="bg-bg-surface/80 backdrop-blur-md border-white/10">
        <CardHeader>
          <CardTitle className="font-display text-text-primary">回答する</CardTitle>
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
              className="bg-bg-elevated border-white/10 text-text-primary placeholder:text-text-muted focus:border-neon-gold focus:ring-2 focus:ring-neon-gold/20 focus:shadow-[0_0_10px_var(--glow-gold)] transition-all duration-200"
            />
            <Button
              onClick={handleSubmitAnswer}
              disabled={isGameOver || answerInput.trim() === ''}
              className="bg-neon-gold text-bg-deep font-semibold shadow-[0_0_10px_var(--glow-gold)] hover:shadow-[0_0_20px_var(--glow-gold),0_0_40px_var(--glow-gold)] hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 disabled:opacity-50 disabled:hover:scale-100 disabled:hover:shadow-[0_0_10px_var(--glow-gold)]"
            >
              回答する
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
