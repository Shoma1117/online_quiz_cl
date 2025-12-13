/**
 * VotingPhasePresentation
 *
 * 投票フェーズのPresentationalコンポーネント
 * - 純粋なUIコンポーネント（propsのみに依存）
 * - Container Componentから呼び出される
 * - NEON NOIR デザインシステム適用
 *
 * @see docs/nextjs-basic-principle/part_2_container_presentational_pattern.md
 * @see docs/specs/client-tdd/tasks.md - 9.1 VotingPhaseコンポーネント
 * @see docs/specs/frontend-redesign/design-spec.md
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
      {/* タイトル - T070: Rajdhaniフォント＆パープル/投票テーマ */}
      <Card className="bg-bg-surface/80 backdrop-blur-md border-neon-magenta/30 shadow-[0_0_20px_var(--glow-magenta)]">
        <CardHeader>
          <CardTitle className="text-center font-display text-2xl text-neon-magenta text-glow-magenta tracking-wider uppercase">
            インサイダー投票
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-center text-text-secondary">
            インサイダーだと思う人に投票してください
          </p>
        </CardContent>
      </Card>

      {/* 投票済みメッセージ - T073: シアンチェックマークとボーダー */}
      {hasVoted && (
        <Card className="border-neon-cyan/50 bg-bg-surface/80 backdrop-blur-md shadow-[0_0_20px_var(--glow-cyan)]">
          <CardContent className="pt-4">
            <div className="flex items-center justify-center gap-2">
              <svg
                className="w-6 h-6 text-neon-cyan"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
              <span className="font-bold text-neon-cyan font-display text-glow-cyan">投票済み</span>
            </div>
            <p className="text-center text-sm text-text-secondary mt-2">
              他のプレイヤーの投票を待っています...
            </p>
          </CardContent>
        </Card>
      )}

      {/* プレイヤー一覧 - T071: グラスエフェクトとホバーグロー */}
      <Card className="bg-bg-surface/80 backdrop-blur-md border-white/10">
        <CardHeader>
          <CardTitle className="font-display text-text-primary">投票対象</CardTitle>
        </CardHeader>
        <CardContent>
          {votablePlayers.length === 0 ? (
            <p className="text-center text-text-muted">
              投票対象がいません
            </p>
          ) : (
            <ul className="space-y-3">
              {votablePlayers.map((player) => (
                <li
                  key={player.playerId}
                  className={`
                    flex items-center justify-between p-4 rounded-lg
                    bg-bg-elevated/60 backdrop-blur-sm
                    border border-white/10
                    transition-all duration-300
                    ${!hasVoted ? 'hover:border-neon-cyan/50 hover:shadow-[0_0_15px_var(--glow-cyan)] hover:bg-bg-elevated/80 cursor-pointer' : ''}
                  `}
                >
                  {/* T072: プレイヤーアバター＆名前 */}
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-neon-cyan/30 to-neon-magenta/30 flex items-center justify-center text-text-primary font-bold ring-2 ring-white/10">
                      {player.nickName.charAt(0).toUpperCase()}
                    </div>
                    <span className="font-medium text-text-primary">{player.nickName}</span>
                  </div>
                  {/* T074: 投票ボタンをネオンバリアントに */}
                  <Button
                    onClick={() => onVote(player.playerId)}
                    disabled={hasVoted}
                    size="sm"
                    className={`
                      font-semibold transition-all duration-200
                      ${hasVoted
                        ? 'bg-transparent border border-white/20 text-text-muted hover:bg-transparent'
                        : 'bg-neon-cyan text-bg-deep shadow-[0_0_10px_var(--glow-cyan)] hover:shadow-[0_0_20px_var(--glow-cyan),0_0_40px_var(--glow-cyan)] hover:scale-[1.02] active:scale-[0.98]'
                      }
                    `}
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
