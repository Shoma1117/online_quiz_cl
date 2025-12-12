/**
 * ResultScreenContainer
 *
 * 結果表示画面のContainerコンポーネント
 * - "use client" ディレクティブによりClient Componentとして動作
 * - useGameStoreでresult, votesを取得
 * - useRoomStoreでisHost, playersを取得
 * - useWebSocketでRESTART_GAME, LEAVE_ROOMメッセージ送信
 * - LEFT_ROOM受信時: /lobbyに遷移
 * - votesのプレイヤーIDをニックネームに変換してPresentationalに渡す
 *
 * @see docs/nextjs-basic-principle/part_2_container_presentational_pattern.md
 * @see docs/specs/client-tdd/tasks.md - 10.1 ResultScreenコンポーネント
 */
'use client'

import { useCallback, useEffect, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { ResultScreenPresentation } from './presentational'
import { useWebSocket } from '@/components/providers/websocket-provider'
import { useGameStore } from '@/stores/gameStore'
import { useRoomStore } from '@/stores/roomStore'
import { useChatStore } from '@/stores/chatStore'
import { useErrorStore } from '@/stores/errorStore'
import { Card, CardContent } from '@/components/ui/card'
import type { ServerMessage } from '@/types/websocket'

/**
 * 結果表示画面のContainer Component
 */
export function ResultScreenContainer() {
  const router = useRouter()
  const { connect, send, subscribe, unsubscribe } = useWebSocket()
  const { result, votes, votablePlayers, reset: resetGame } = useGameStore()
  const { isHost, reset: resetRoom } = useRoomStore()
  const { reset: resetChat } = useChatStore()
  const { reset: resetError } = useErrorStore()

  // プレイヤーIDからニックネームへの変換関数
  const getPlayerNickName = useCallback(
    (playerId: string): string => {
      const player = votablePlayers.find((p) => p.playerId === playerId)
      return player?.nickName ?? playerId
    },
    [votablePlayers]
  )

  // votesのIDをニックネームに変換
  const votesWithNickNames = useMemo(() => {
    if (!votes) return null
    const converted: Record<string, string[]> = {}
    for (const [targetId, voterIds] of Object.entries(votes)) {
      const targetNickName = getPlayerNickName(targetId)
      converted[targetNickName] = voterIds.map(getPlayerNickName)
    }
    return converted
  }, [votes, getPlayerNickName])

  // WebSocket接続を確保
  useEffect(() => {
    connect()
  }, [connect])

  // LEFT_ROOMメッセージハンドラ
  useEffect(() => {
    const handleLeftRoom = (_message: ServerMessage) => {
      // 全てのストアをリセットしてからロビーに遷移
      resetChat()
      resetGame()
      resetRoom()
      resetError()
      router.push('/lobby')
    }

    subscribe('LEFT_ROOM', handleLeftRoom)
    return () => {
      unsubscribe('LEFT_ROOM', handleLeftRoom)
    }
  }, [subscribe, unsubscribe, router, resetChat, resetGame, resetRoom, resetError])

  // 再戦リクエスト
  const handleRestart = useCallback(() => {
    send({
      type: 'RESTART_GAME',
    })
  }, [send])

  // ロビーに戻る
  const handleLeave = useCallback(() => {
    send({
      type: 'LEAVE_ROOM',
    })
  }, [send])

  // resultがnullの場合はローディング表示
  if (!result) {
    return (
      <div className="w-full max-w-2xl mx-auto">
        <Card>
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground">読み込み中...</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <ResultScreenPresentation
      winner={result.winnerTeam}
      insiderNickName={result.insiderNickName}
      votes={votesWithNickNames}
      correctAnswer={result.correctAnswer}
      isHost={isHost}
      onRestart={handleRestart}
      onLeave={handleLeave}
    />
  )
}
