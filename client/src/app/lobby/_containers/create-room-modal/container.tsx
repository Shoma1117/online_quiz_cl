'use client'

/**
 * CreateRoomModalContainer
 *
 * ルーム作成モーダルのContainerコンポーネント
 * - "use client" ディレクティブによりClient Componentとして動作
 * - useWebSocketを使用してCREATE_ROOM送信
 * - ROOM_CREATED受信でルームページへ遷移
 *
 * @see docs/nextjs-basic-principle/part_2_container_presentational_pattern.md
 */

import { useState, useEffect, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import {
  CreateRoomModalPresentation,
  type CreateRoomFormData,
} from './presentational'
import { useWebSocket } from '@/components/providers/websocket-provider'
import { useRoomStore } from '@/stores/roomStore'
import type { ServerMessage, RoomCreatedMessage, PlayerJoinedMessage } from '@/types/websocket'

export interface CreateRoomModalContainerProps {
  isOpen: boolean
  onClose: () => void
}

/**
 * ルーム作成モーダルのContainer Component
 */
export function CreateRoomModalContainer({
  isOpen,
  onClose,
}: CreateRoomModalContainerProps) {
  const router = useRouter()
  const { send, connect, subscribe, unsubscribe } = useWebSocket()
  const setIsHost = useRoomStore((state) => state.setIsHost)
  const setPlayers = useRoomStore((state) => state.setPlayers)
  const setIsPlayersLoaded = useRoomStore((state) => state.setIsPlayersLoaded)

  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  // refを使用してcreatedRoomIdを追跡（ROOM_CREATEDとPLAYER_JOINEDが連続で来る場合に対応）
  const createdRoomIdRef = useRef<string | null>(null)

  // WebSocket接続を確保
  useEffect(() => {
    connect()
  }, [connect])

  // ROOM_CREATED・PLAYER_JOINED受信時の処理
  useEffect(() => {
    const handleRoomCreated = (message: ServerMessage) => {
      const msg = message as RoomCreatedMessage
      setIsHost(true) // ルーム作成者はホスト
      createdRoomIdRef.current = msg.roomId // refに保存（同期的に更新）
    }

    const handlePlayerJoined = (message: ServerMessage) => {
      const roomId = createdRoomIdRef.current
      if (roomId) {
        const playerJoined = message as PlayerJoinedMessage
        // playerListからPlayerオブジェクトを作成してStoreに設定
        const players = playerJoined.playerList.map((nickName, index) => ({
          playerId: `player-${index}`,
          nickName,
          isHost: index === 0,
        }))
        setPlayers(players)
        setIsPlayersLoaded(true)
        setIsLoading(false)
        onClose()
        router.push(`/room/${roomId}`)
      }
    }

    subscribe('ROOM_CREATED', handleRoomCreated)
    subscribe('PLAYER_JOINED', handlePlayerJoined)

    return () => {
      unsubscribe('ROOM_CREATED', handleRoomCreated)
      unsubscribe('PLAYER_JOINED', handlePlayerJoined)
    }
  }, [subscribe, unsubscribe, setIsHost, router, setPlayers, setIsPlayersLoaded, onClose])

  // フォーム送信処理
  const handleSubmit = useCallback(
    (data: CreateRoomFormData) => {
      // バリデーション
      if (!data.roomName.trim()) {
        setError('ルーム名を入力してください')
        return
      }

      setError(null)
      setIsLoading(true)

      send({
        type: 'CREATE_ROOM',
        roomName: data.roomName,
        category: data.category || '動物', // デフォルトカテゴリ
      })
    },
    [send]
  )

  // モーダルを閉じる処理
  const handleClose = useCallback(() => {
    setError(null)
    setIsLoading(false)
    onClose()
  }, [onClose])

  return (
    <CreateRoomModalPresentation
      isOpen={isOpen}
      isLoading={isLoading}
      error={error}
      onSubmit={handleSubmit}
      onClose={handleClose}
    />
  )
}
