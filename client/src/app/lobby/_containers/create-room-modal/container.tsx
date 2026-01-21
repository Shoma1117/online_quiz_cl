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

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import {
  CreateRoomModalPresentation,
  type CreateRoomFormData,
} from './presentational'
import { useWebSocket } from '@/components/providers/websocket-provider'
import { useRoomStore } from '@/stores/roomStore'
import { useUserStore } from '@/stores/userStore'
import type { ServerMessage, RoomCreatedMessage } from '@/types/websocket'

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
  const nickName = useUserStore((state) => state.nickName)

  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // WebSocket接続を確保
  useEffect(() => {
    connect()
  }, [connect])

  // ROOM_CREATED受信時の処理
  useEffect(() => {
    const handleRoomCreated = (message: ServerMessage) => {
      const msg = message as RoomCreatedMessage
      setIsHost(true) // ルーム作成者はホスト

      // 自分自身をプレイヤーとして設定（サーバーはPLAYER_JOINEDを送信しない）
      const players = [{
        playerId: 'player-0',
        nickName: nickName || 'ホスト',
        isHost: true,
      }]
      setPlayers(players)
      setIsPlayersLoaded(true)

      setIsLoading(false)
      setIsHost(true) // ルーム作成者はホスト
      onClose()
      router.push(`/room/${msg.roomId}`)
    }

    subscribe('ROOM_CREATED', handleRoomCreated)

    return () => {
      unsubscribe('ROOM_CREATED', handleRoomCreated)
    }
  }, [subscribe, unsubscribe, setIsHost, router, setPlayers, setIsPlayersLoaded, onClose, nickName])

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
