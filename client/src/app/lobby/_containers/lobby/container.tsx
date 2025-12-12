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
import type { ServerMessage, RoomListMessage, RoomCreatedMessage, PlayerJoinedMessage } from '@/types/websocket'

/**
 * ロビー画面のContainer Component
 */
export function LobbyContainer() {
  const router = useRouter()
  const { send, connect, subscribe, unsubscribe } = useWebSocket()
  const rooms = useRoomStore((state) => state.rooms)
  const setRooms = useRoomStore((state) => state.setRooms)
  const setIsHost = useRoomStore((state) => state.setIsHost)
  const setPlayers = useRoomStore((state) => state.setPlayers)
  const setIsPlayersLoaded = useRoomStore((state) => state.setIsPlayersLoaded)

  const [isLoading, setIsLoading] = useState(true)
  const [isReloading, setIsReloading] = useState(false)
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
      setIsReloading(false)
    }

    subscribe('ROOM_LIST', handleRoomList)

    return () => {
      unsubscribe('ROOM_LIST', handleRoomList)
    }
  }, [subscribe, unsubscribe, setRooms])

  // PLAYER_JOINED受信時の処理（ルーム参加後の遷移）
  useEffect(() => {
    const handlePlayerJoined = (message: ServerMessage) => {
      if (joiningRoomId) {
        const playerJoined = message as PlayerJoinedMessage
        // playerListからPlayerオブジェクトを作成してStoreに設定
        const players = playerJoined.playerList.map((nickName, index) => ({
          playerId: `player-${index}`,
          nickName,
          isHost: index === 0,
        }))
        setPlayers(players)
        setIsPlayersLoaded(true)
        router.push(`/room/${joiningRoomId}`)
      }
    }

    subscribe('PLAYER_JOINED', handlePlayerJoined)

    return () => {
      unsubscribe('PLAYER_JOINED', handlePlayerJoined)
    }
  }, [subscribe, unsubscribe, joiningRoomId, router, setPlayers, setIsPlayersLoaded])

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

  // リロードボタンクリック時の処理
  const handleReload = useCallback(() => {
    setIsReloading(true)
    send({
      type: 'GET_ROOM_LIST',
    })
  }, [send])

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
        isReloading={isReloading}
        onRoomClick={handleRoomClick}
        onCreateRoomClick={handleCreateRoomClick}
        onReload={handleReload}
      />
      <CreateRoomModalContainer
        isOpen={isCreateModalOpen}
        onClose={handleCloseCreateModal}
      />
    </>
  )
}
