/**
 * VotingPhasePresentation
 *
 * 投票フェーズのPresentationalコンポーネント
 * - 純粋なUIコンポーネント（propsのみに依存）
 * - Container Componentから呼び出される
 *
 * @see docs/nextjs-basic-principle/part_2_container_presentational_pattern.md
 * @see docs/specs/client-tdd/tasks.md - 9.1 VotingPhaseコンポーネント
 */

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import type { Player } from '@/types/websocket'

export interface VotingPhasePresentationProps {
  votablePlayers: Player[]
  hasVoted: boolean
  onVote: (targetPlayerId: string) => void
}

export function VotingPhasePresentation({
  votablePlayers,
  hasVoted,
  onVote,
}: VotingPhasePresentationProps) {
  return (
    <div data-testid="voting-phase" className="space-y-4 w-full max-w-2xl mx-auto">
      {/* タイトル */}
      <Card>
        <CardHeader>
          <CardTitle className="text-center">インサイダー投票</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-center text-muted-foreground">
            インサイダーだと思う人に投票してください
          </p>
        </CardContent>
      </Card>

      {/* 投票済みメッセージ */}
      {hasVoted && (
        <Card className="border-primary bg-primary/10">
          <CardContent className="pt-4">
            <p className="text-center font-bold text-primary">投票済み</p>
            <p className="text-center text-sm text-muted-foreground">
              他のプレイヤーの投票を待っています...
            </p>
          </CardContent>
        </Card>
      )}

      {/* プレイヤー一覧 */}
      <Card>
        <CardHeader>
          <CardTitle>投票対象</CardTitle>
        </CardHeader>
        <CardContent>
          {votablePlayers.length === 0 ? (
            <p className="text-center text-muted-foreground">
              投票対象がいません
            </p>
          ) : (
            <ul className="space-y-2">
              {votablePlayers.map((player) => (
                <li
                  key={player.playerId}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  <span className="font-medium">{player.nickName}</span>
                  <Button
                    onClick={() => onVote(player.playerId)}
                    disabled={hasVoted}
                    variant={hasVoted ? 'outline' : 'default'}
                    size="sm"
                  >
                    投票
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
