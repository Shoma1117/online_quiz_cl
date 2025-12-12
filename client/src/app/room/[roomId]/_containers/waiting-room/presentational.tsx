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
      <Card className="w-full max-w-md mx-auto">
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin mr-2" />
          <span>参加者を読み込み中...</span>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="text-center">待機室</CardTitle>
        <p className="text-center text-muted-foreground">
          {players.length}人が参加中
        </p>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* プレイヤー一覧 */}
        <div>
          <h3 className="font-semibold mb-2">参加者</h3>
          <ul className="space-y-2">
            {players.map((player) => (
              <li
                key={player.playerId}
                className="flex items-center justify-between p-2 rounded-md bg-muted"
              >
                <span>{player.nickName}</span>
                {player.isHost && (
                  <span className="text-xs bg-primary text-primary-foreground px-2 py-1 rounded">
                    ホスト
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>

        {/* プレイヤー不足警告 */}
        {!canStart && isHost && (
          <p className="text-sm text-destructive text-center">
            ゲームを開始するには3人以上必要です
          </p>
        )}

        {/* 待機メッセージ（非ホスト用） */}
        {!isHost && (
          <p className="text-sm text-muted-foreground text-center">
            ホストがゲームを開始するまでお待ちください
          </p>
        )}

        {/* アクションボタン */}
        <div className="flex flex-col gap-2">
          {isHost && (
            <Button
              onClick={onStartGame}
              disabled={!canStart}
              className="w-full"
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
