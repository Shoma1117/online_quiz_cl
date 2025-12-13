/**
 * ResultScreenPresentation
 *
 * 結果表示画面のPresentationalコンポーネント
 * - 純粋なUIコンポーネント（propsのみに依存）
 * - Container Componentから呼び出される
 * - NEON NOIRデザインシステム適用
 *
 * @see docs/nextjs-basic-principle/part_2_container_presentational_pattern.md
 * @see docs/specs/client-tdd/tasks.md - 10.1 ResultScreenコンポーネント
 * @see docs/specs/frontend-redesign/design-spec.md - Result Screen
 */

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import type { WinnerTeam } from '@/types/websocket'

export interface ResultScreenPresentationProps {
  winner: WinnerTeam
  insiderNickName: string
  votes: Record<string, string[]> | null
  correctAnswer: string
  isHost: boolean
  onRestart: () => void
  onLeave: () => void
}

/**
 * 結果表示画面のPresentation Component
 *
 * NEON NOIR Design:
 * - T039: Winner announcement with large Rajdhani text and glow
 * - T040: Winner-based Card styling (citizen=cyan border, insider=magenta border)
 * - T041: Correct answer display with gold accent border
 * - T042: Insider reveal with magenta text-glow effect
 * - T043: Staggered fade-in animation for vote results
 * - T044: Action buttons with neon/ghost-neon variants
 */
export function ResultScreenPresentation({
  winner,
  insiderNickName,
  votes,
  correctAnswer,
  isHost,
  onRestart,
  onLeave,
}: ResultScreenPresentationProps) {
  const isCitizenWinner = winner === 'CITIZEN'

  return (
    <div data-testid="result-screen" className="space-y-4 w-full max-w-2xl mx-auto">
      {/* タイトル */}
      <Card className="animate-fade-in-up">
        <CardHeader>
          <CardTitle className="text-center font-display text-xl">ゲーム結果</CardTitle>
        </CardHeader>
      </Card>

      {/* 勝利チーム - T039, T040 */}
      <Card
        variant={isCitizenWinner ? 'citizen' : 'insider'}
        className="animate-scale-in"
      >
        <CardContent className="pt-6">
          <p
            className={`text-center text-3xl font-display font-bold uppercase tracking-wider ${
              isCitizenWinner
                ? 'text-neon-cyan text-glow-cyan'
                : 'text-neon-magenta text-glow-magenta'
            }`}
          >
            {isCitizenWinner ? '市民チームの勝利!' : 'インサイダーの勝利!'}
          </p>
        </CardContent>
      </Card>

      {/* 正解 - T041 */}
      <Card className="animate-fade-in-up stagger-1 border-neon-gold/30 shadow-[0_0_15px_var(--glow-gold)]">
        <CardHeader>
          <CardTitle className="font-display text-neon-gold">正解</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-center text-2xl font-display font-bold text-neon-gold text-glow-gold">
            {correctAnswer}
          </p>
        </CardContent>
      </Card>

      {/* インサイダー公開 - T042 */}
      <Card className="animate-fade-in-up stagger-2">
        <CardHeader>
          <CardTitle className="font-display">インサイダー</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-center text-2xl font-display font-bold text-neon-magenta text-glow-magenta animate-glow-reveal">
            {insiderNickName}
          </p>
        </CardContent>
      </Card>

      {/* 投票結果 - T043 */}
      {votes !== null && (
        <Card className="animate-fade-in-up stagger-3">
          <CardHeader>
            <CardTitle className="font-display">投票結果</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {Object.entries(votes).map(([targetId, voterNames], index) => (
                <li
                  key={targetId}
                  className={`flex items-center justify-between p-3 border border-white/10 rounded-lg bg-bg-elevated/50 animate-fade-in-up`}
                  style={{ animationDelay: `${0.1 * (index + 1)}s` }}
                >
                  <span className="font-medium text-text-primary">{targetId}</span>
                  <span className="text-neon-cyan font-display font-semibold">
                    {voterNames.length}票
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* アクションボタン - T044 */}
      <Card className="animate-fade-in-up stagger-4">
        <CardContent className="pt-6 flex flex-col gap-3">
          {isHost && (
            <Button onClick={onRestart} variant="neon" className="w-full">
              再戦する
            </Button>
          )}
          <Button onClick={onLeave} variant="ghost-neon" className="w-full">
            ロビーに戻る
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
