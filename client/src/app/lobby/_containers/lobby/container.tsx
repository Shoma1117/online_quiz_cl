'use client'

/**
 * LobbyContainer
 *
 * ロビー画面のContainerコンポーネント
 * - Store連携（RoomStore, useWebSocket）
 * - GET_ROOM_LIST送信
 * - ROOM_LIST受信処理
 *
 * @see docs/nextjs-basic-principle/part_2_container_presentational_pattern.md
 */

import { useState, useEffect, useCallback } from 'react'
import { LobbyPresentation } from './presentational'
import { CreateRoomModalContainer } from '../create-room-modal'
import { useRoomStore } from '@/stores/roomStore'
import { useWebSocket } from '@/components/providers/websocket-provider'
import type { ServerMessage, RoomListMessage } from '@/types/websocket'

/**
 * ロビー画面のContainer Component
 */
export function LobbyContainer() {
  const { send, connect, subscribe, unsubscribe } = useWebSocket()
  const rooms = useRoomStore((state) => state.rooms)
  const setRooms = useRoomStore((state) => state.setRooms)

  const [isLoading, setIsLoading] = useState(true)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)

  // WebSocket接続を確保してからGET_ROOM_LISTを送信
  useEffect(() => {
    connect()
    // 接続後にGET_ROOM_LISTを送信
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

  // ルームクリック時の処理
  const handleRoomClick = useCallback(
    (roomId: string) => {
      send({
        type: 'JOIN_ROOM',
        roomId,
      })
    },
    [send]
  )

  // ルーム作成ボタンクリック時の処理
  const handleCreateRoomClick = useCallback(() => {
    setIsCreateModalOpen(true)
  }, [])

  // モーダルを閉じる処理
  const handleCloseCreateModal = useCallback(() => {
    setIsCreateModalOpen(false)
  }, [])

  return (
    <>
      <LobbyPresentation
        rooms={rooms}
        isLoading={isLoading}
        onRoomClick={handleRoomClick}
        onCreateRoomClick={handleCreateRoomClick}
      />
      <CreateRoomModalContainer
        isOpen={isCreateModalOpen}
        onClose={handleCloseCreateModal}
      />
    </>
  )
}
