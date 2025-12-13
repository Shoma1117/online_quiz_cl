/**
 * WaitingRoomPresentation
 *
 * 待機室のPresentationalコンポーネント
 * - 純粋なUIコンポーネント（propsのみに依存）
 * - Container Componentから呼び出される
 *
 * @see docs/nextjs-basic-principle/part_2_container_presentational_pattern.md
 */

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Loader2 } from 'lucide-react'
import type { Player } from '@/types/websocket'

export interface WaitingRoomPresentationProps {
  players: Player[]
  isHost: boolean
  canStart: boolean
  isLoading: boolean
  onStartGame: () => void
  onLeave: () => void
}

/**
 * プレイヤーアバターコンポーネント
 * ニックネームの最初の文字を表示し、グラデーション背景を適用
 */
function PlayerAvatar({ name }: { name: string }) {
  const initial = name.charAt(0).toUpperCase()

  return (
    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-neon-cyan/30 to-neon-magenta/30 flex items-center justify-center text-text-primary font-bold ring-2 ring-white/10">
      {initial}
    </div>
  )
}

/**
 * 待機室のPresentation Component
 */
export function WaitingRoomPresentation({
  players,
  isHost,
  canStart,
  isLoading,
  onStartGame,
  onLeave,
}: WaitingRoomPresentationProps) {
  // ローディング表示
  if (isLoading) {
    return (
      <Card variant="elevated" className="w-full max-w-md mx-auto">
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin mr-2 text-neon-cyan" />
          <span className="text-text-secondary">参加者を読み込み中...</span>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card variant="elevated" className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="text-center font-display text-2xl text-neon-cyan">
          待機室
        </CardTitle>
        <p className="text-center text-text-secondary">
          {players.length}人が参加中
        </p>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* プレイヤー一覧 */}
        <div>
          <h3 className="font-display font-semibold mb-3 text-text-primary">
            参加者
          </h3>
          <ul className="space-y-2">
            {players.map((player, index) => (
              <li
                key={player.playerId}
                className="flex items-center gap-3 p-3 rounded-lg bg-bg-surface border border-white/5 animate-scale-in"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <PlayerAvatar name={player.nickName} />
                <span className="flex-1 text-text-primary">
                  {player.nickName}
                </span>
                {player.isHost && (
                  <span className="text-xs font-semibold px-2 py-1 rounded bg-gradient-to-r from-neon-gold/20 to-neon-gold/10 text-neon-gold border border-neon-gold/30">
                    ホスト
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>

        {/* プレイヤー不足警告 */}
        {!canStart && isHost && (
          <p className="text-sm text-neon-red text-center">
            ゲームを開始するには3人以上必要です
          </p>
        )}

        {/* 待機メッセージ（非ホスト用） */}
        {!isHost && (
          <p className="text-sm text-text-muted text-center">
            ホストがゲームを開始するまでお待ちください
          </p>
        )}

        {/* アクションボタン */}
        <div className="flex flex-col gap-2">
          {isHost && (
            <Button
              variant="neon"
              onClick={onStartGame}
              disabled={!canStart}
              className={`w-full ${canStart ? 'animate-neon-pulse' : ''}`}
            >
              ゲーム開始
            </Button>
          )}
          <Button
            variant="outline"
            onClick={onLeave}
            className="w-full"
          >
            退出
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
