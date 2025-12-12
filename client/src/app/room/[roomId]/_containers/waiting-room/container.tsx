'use client'

/**
 * WaitingRoomContainer
 *
 * 待機室のContainerコンポーネント
 * - "use client" ディレクティブによりClient Componentとして動作
 * - useRoomStoreでプレイヤー情報を取得
 * - useWebSocketでSTART_GAME, LEAVE_ROOM送信
 *
 * @see docs/nextjs-basic-principle/part_2_container_presentational_pattern.md
 */

import { useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { WaitingRoomPresentation } from './presentational'
import { useWebSocket } from '@/components/providers/websocket-provider'
import { useRoomStore } from '@/stores/roomStore'
import { useChatStore } from '@/stores/chatStore'
import { useGameStore } from '@/stores/gameStore'
import { useErrorStore } from '@/stores/errorStore'
import type { ServerMessage } from '@/types/websocket'

/** 最小プレイヤー数 */
const MIN_PLAYERS = 3

/**
 * 待機室のContainer Component
 */
export function WaitingRoomContainer() {
  const router = useRouter()
  const { send, connect, subscribe, unsubscribe } = useWebSocket()
  const { players, isHost, isPlayersLoaded, reset: resetRoom } = useRoomStore()
  const { reset: resetChat } = useChatStore()
  const { reset: resetGame } = useGameStore()
  const { reset: resetError } = useErrorStore()

  // ゲーム開始可能かどうか（3人以上）
  const canStart = players.length >= MIN_PLAYERS

  // ローディング状態（プレイヤー情報がまだ読み込まれていない場合）
  const isLoading = !isPlayersLoaded

  // WebSocket接続を確保
  useEffect(() => {
    connect()
  }, [connect])

  // LEFT_ROOM受信時の処理
  useEffect(() => {
    const handleLeftRoom = (message: ServerMessage) => {
      if (message.type === 'LEFT_ROOM') {
        // 全てのストアをリセットしてからロビーに遷移
        resetChat()
        resetGame()
        resetRoom()
        resetError()
        router.push('/lobby')
      }
    }

    subscribe('LEFT_ROOM', handleLeftRoom)

    return () => {
      unsubscribe('LEFT_ROOM', handleLeftRoom)
    }
  }, [subscribe, unsubscribe, router, resetChat, resetGame, resetRoom, resetError])

  // ゲーム開始
  const handleStartGame = useCallback(() => {
    send({ type: 'START_GAME' })
  }, [send])

  // 退出
  const handleLeave = useCallback(() => {
    send({ type: 'LEAVE_ROOM' })
  }, [send])

  return (
    <WaitingRoomPresentation
      players={players}
      isHost={isHost}
      canStart={canStart}
      isLoading={isLoading}
      onStartGame={handleStartGame}
      onLeave={handleLeave}
    />
  )
}
