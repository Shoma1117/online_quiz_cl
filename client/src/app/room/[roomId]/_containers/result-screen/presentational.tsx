/**
 * ResultScreenPresentation
 *
 * 結果表示画面のPresentationalコンポーネント
 * - 純粋なUIコンポーネント（propsのみに依存）
 * - Container Componentから呼び出される
 *
 * @see docs/nextjs-basic-principle/part_2_container_presentational_pattern.md
 * @see docs/specs/client-tdd/tasks.md - 10.1 ResultScreenコンポーネント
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

export function ResultScreenPresentation({
  winner,
  insiderNickName,
  votes,
  correctAnswer,
  isHost,
  onRestart,
  onLeave,
}: ResultScreenPresentationProps) {
  return (
    <div data-testid="result-screen" className="space-y-4 w-full max-w-2xl mx-auto">
      {/* タイトル */}
      <Card>
        <CardHeader>
          <CardTitle className="text-center">ゲーム結果</CardTitle>
        </CardHeader>
      </Card>

      {/* 勝利チーム */}
      <Card
        className={
          winner === 'CITIZEN'
            ? 'border-blue-500 bg-blue-50 dark:bg-blue-950 dark:border-blue-400'
            : 'border-red-500 bg-red-50 dark:bg-red-950 dark:border-red-400'
        }
      >
        <CardContent className="pt-6">
          <p className="text-center text-2xl font-bold">
            {winner === 'CITIZEN' ? '市民チームの勝利!' : 'インサイダーの勝利!'}
          </p>
        </CardContent>
      </Card>

      {/* 正解 */}
      <Card>
        <CardHeader>
          <CardTitle>正解</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-center text-xl font-bold">{correctAnswer}</p>
        </CardContent>
      </Card>

      {/* インサイダー公開 */}
      <Card>
        <CardHeader>
          <CardTitle>インサイダー</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-center text-xl font-bold text-red-600">{insiderNickName}</p>
        </CardContent>
      </Card>

      {/* 投票結果 */}
      {votes !== null && (
        <Card>
          <CardHeader>
            <CardTitle>投票結果</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {Object.entries(votes).map(([targetId, voterNames]) => (
                <li
                  key={targetId}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  <span className="font-medium">{targetId}</span>
                  <span className="text-muted-foreground">{voterNames.length}票</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* アクションボタン */}
      <Card>
        <CardContent className="pt-6 flex flex-col gap-3">
          {isHost && (
            <Button onClick={onRestart} className="w-full">
              再戦する
            </Button>
          )}
          <Button onClick={onLeave} variant="outline" className="w-full">
            ロビーに戻る
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
