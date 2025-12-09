'use client'

/**
 * RoomListContainer
 *
 * ルーム一覧のContainerコンポーネント
 * - Store連携（RoomStore, useWebSocket）
 * - GET_ROOM_LIST送信
 * - ROOM_LIST受信処理
 * - JOIN_ROOM送信
 *
 * @see docs/nextjs-basic-principle/part_2_container_presentational_pattern.md
 */

import { useState, useEffect, useCallback } from 'react'
import { RoomListPresentation } from './presentational'
import { useRoomStore } from '@/stores/roomStore'
import { useWebSocket } from '@/components/providers/websocket-provider'
import type { ServerMessage, RoomListMessage } from '@/types/websocket'

/**
 * ルーム一覧のContainer Component
 */
export function RoomListContainer() {
  const { send, connect, subscribe, unsubscribe } = useWebSocket()
  const rooms = useRoomStore((state) => state.rooms)
  const setRooms = useRoomStore((state) => state.setRooms)

  const [isLoading, setIsLoading] = useState(true)

  // WebSocket接続を確保してからGET_ROOM_LISTを送信
  useEffect(() => {
    connect()
    send({
      type: 'GET_ROOM_LIST',
    })
  }, [connect, send])

  // ROOM_LIST受信時の処理
  useEffect(() => {
    const handleRoomList = (message: ServerMessage) => {
      const msg = message as RoomListMessage
      setRooms(msg.rooms)
      setIsLoading(false)
    }

    subscribe('ROOM_LIST', handleRoomList)

    return () => {
      unsubscribe('ROOM_LIST', handleRoomList)
    }
  }, [subscribe, unsubscribe, setRooms])

  // ルーム参加処理
  const handleJoin = useCallback(
    (roomId: string) => {
      send({
        type: 'JOIN_ROOM',
        roomId,
      })
    },
    [send]
  )

  return (
    <RoomListPresentation
      rooms={rooms}
      isLoading={isLoading}
      onJoin={handleJoin}
    />
  )
}
