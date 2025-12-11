'use client'

/**
 * LobbyContainer
 *
 * ロビー画面のContainerコンポーネント
 * - Store連携（RoomStore, useWebSocket）
 * - GET_ROOM_LIST送信
 * - ROOM_LIST受信処理
 * - ルーム参加/作成後の遷移処理
 *
 * @see docs/nextjs-basic-principle/part_2_container_presentational_pattern.md
 */

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { LobbyPresentation } from './presentational'
import { CreateRoomModalContainer } from '../create-room-modal'
import { useRoomStore } from '@/stores/roomStore'
import { useWebSocket } from '@/components/providers/websocket-provider'
import type { ServerMessage, RoomListMessage, RoomCreatedMessage } from '@/types/websocket'

/**
 * ロビー画面のContainer Component
 */
export function LobbyContainer() {
  const router = useRouter()
  const { send, connect, subscribe, unsubscribe } = useWebSocket()
  const rooms = useRoomStore((state) => state.rooms)
  const setRooms = useRoomStore((state) => state.setRooms)
  const setIsHost = useRoomStore((state) => state.setIsHost)

  const [isLoading, setIsLoading] = useState(true)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [joiningRoomId, setJoiningRoomId] = useState<string | null>(null)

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

  // PLAYER_JOINED受信時の処理（ルーム参加後の遷移）
  useEffect(() => {
    const handlePlayerJoined = () => {
      if (joiningRoomId) {
        router.push(`/room/${joiningRoomId}`)
      }
    }

    subscribe('PLAYER_JOINED', handlePlayerJoined)

    return () => {
      unsubscribe('PLAYER_JOINED', handlePlayerJoined)
    }
  }, [subscribe, unsubscribe, joiningRoomId, router])

  // ROOM_CREATED受信時の処理（ルーム作成後の遷移）
  useEffect(() => {
    const handleRoomCreated = (message: ServerMessage) => {
      const msg = message as RoomCreatedMessage
      router.push(`/room/${msg.roomId}`)
    }

    subscribe('ROOM_CREATED', handleRoomCreated)

    return () => {
      unsubscribe('ROOM_CREATED', handleRoomCreated)
    }
  }, [subscribe, unsubscribe, router])

  // ルームクリック時の処理
  const handleRoomClick = useCallback(
    (roomId: string) => {
      setJoiningRoomId(roomId)
      setIsHost(false) // 参加者はホストではない
      send({
        type: 'JOIN_ROOM',
        roomId,
      })
    },
    [send, setIsHost]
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
