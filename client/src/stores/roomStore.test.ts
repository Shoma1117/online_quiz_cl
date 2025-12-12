/**
 * RoomStore テスト
 *
 * ルーム情報を管理するZustand storeのテスト
 */
import { describe, it, expect, beforeEach } from 'vitest'
import { useRoomStore } from './roomStore'
import type { Room, Player } from '@/types/websocket'

// テスト用のモックデータ
const mockRoom: Room = {
  roomId: 'room-1',
  roomName: 'テストルーム',
  category: '動物',
  hostName: 'ホスト太郎',
  playerCount: 4,
  currentCount: 2,
}

const mockRoom2: Room = {
  roomId: 'room-2',
  roomName: '別のルーム',
  category: '食べ物',
  hostName: '別のホスト',
  playerCount: 4,
  currentCount: 1,
}

const mockPlayer1: Player = {
  playerId: 'player-1',
  nickName: 'プレイヤー1',
  isHost: true,
}

const mockPlayer2: Player = {
  playerId: 'player-2',
  nickName: 'プレイヤー2',
  isHost: false,
}

const mockPlayer3: Player = {
  playerId: 'player-3',
  nickName: 'プレイヤー3',
  isHost: false,
}

describe('RoomStore', () => {
  beforeEach(() => {
    // 各テスト前にstoreをリセット
    useRoomStore.getState().reset()
  })

  describe('初期状態', () => {
    it('初期状態で rooms は空配列である', () => {
      const state = useRoomStore.getState()

      expect(state.rooms).toEqual([])
    })

    it('初期状態で currentRoom は null である', () => {
      const state = useRoomStore.getState()

      expect(state.currentRoom).toBeNull()
    })

    it('初期状態で players は空配列である', () => {
      const state = useRoomStore.getState()

      expect(state.players).toEqual([])
    })

    it('初期状態で isHost は false である', () => {
      const state = useRoomStore.getState()

      expect(state.isHost).toBe(false)
    })

    it('初期状態で isPlayersLoaded は false である', () => {
      const state = useRoomStore.getState()

      expect(state.isPlayersLoaded).toBe(false)
    })
  })

  describe('setRooms() アクション', () => {
    it('ルーム一覧を設定できる', () => {
      useRoomStore.getState().setRooms([mockRoom, mockRoom2])

      const state = useRoomStore.getState()
      expect(state.rooms).toHaveLength(2)
      expect(state.rooms[0]).toEqual(mockRoom)
      expect(state.rooms[1]).toEqual(mockRoom2)
    })

    it('空配列を設定できる', () => {
      // まず何かを設定
      useRoomStore.getState().setRooms([mockRoom])
      expect(useRoomStore.getState().rooms).toHaveLength(1)

      // 空配列で上書き
      useRoomStore.getState().setRooms([])
      expect(useRoomStore.getState().rooms).toEqual([])
    })

    it('ルーム一覧を上書きできる', () => {
      useRoomStore.getState().setRooms([mockRoom])
      useRoomStore.getState().setRooms([mockRoom2])

      const state = useRoomStore.getState()
      expect(state.rooms).toHaveLength(1)
      expect(state.rooms[0]).toEqual(mockRoom2)
    })
  })

  describe('setCurrentRoom() アクション', () => {
    it('現在のルームを設定できる', () => {
      useRoomStore.getState().setCurrentRoom(mockRoom)

      expect(useRoomStore.getState().currentRoom).toEqual(mockRoom)
    })

    it('null を設定してルームを退出できる', () => {
      useRoomStore.getState().setCurrentRoom(mockRoom)
      useRoomStore.getState().setCurrentRoom(null)

      expect(useRoomStore.getState().currentRoom).toBeNull()
    })

    it('現在のルームを別のルームに変更できる', () => {
      useRoomStore.getState().setCurrentRoom(mockRoom)
      useRoomStore.getState().setCurrentRoom(mockRoom2)

      expect(useRoomStore.getState().currentRoom).toEqual(mockRoom2)
    })
  })

  describe('setPlayers() アクション', () => {
    it('プレイヤー一覧を設定できる', () => {
      useRoomStore.getState().setPlayers([mockPlayer1, mockPlayer2])

      const state = useRoomStore.getState()
      expect(state.players).toHaveLength(2)
      expect(state.players[0]).toEqual(mockPlayer1)
      expect(state.players[1]).toEqual(mockPlayer2)
    })

    it('空配列を設定できる', () => {
      useRoomStore.getState().setPlayers([mockPlayer1])
      useRoomStore.getState().setPlayers([])

      expect(useRoomStore.getState().players).toEqual([])
    })

    it('プレイヤー一覧を上書きできる', () => {
      useRoomStore.getState().setPlayers([mockPlayer1])
      useRoomStore.getState().setPlayers([mockPlayer2, mockPlayer3])

      const state = useRoomStore.getState()
      expect(state.players).toHaveLength(2)
      expect(state.players[0]).toEqual(mockPlayer2)
    })
  })

  describe('addPlayer() アクション', () => {
    it('プレイヤーを追加できる', () => {
      useRoomStore.getState().addPlayer(mockPlayer1)

      const state = useRoomStore.getState()
      expect(state.players).toHaveLength(1)
      expect(state.players[0]).toEqual(mockPlayer1)
    })

    it('複数のプレイヤーを順番に追加できる', () => {
      useRoomStore.getState().addPlayer(mockPlayer1)
      useRoomStore.getState().addPlayer(mockPlayer2)

      const state = useRoomStore.getState()
      expect(state.players).toHaveLength(2)
      expect(state.players[0]).toEqual(mockPlayer1)
      expect(state.players[1]).toEqual(mockPlayer2)
    })

    it('同じプレイヤーIDは重複追加されない', () => {
      useRoomStore.getState().addPlayer(mockPlayer1)
      useRoomStore.getState().addPlayer(mockPlayer1)

      const state = useRoomStore.getState()
      expect(state.players).toHaveLength(1)
    })
  })

  describe('removePlayer() アクション', () => {
    it('プレイヤーを削除できる', () => {
      useRoomStore.getState().setPlayers([mockPlayer1, mockPlayer2])
      useRoomStore.getState().removePlayer('player-1')

      const state = useRoomStore.getState()
      expect(state.players).toHaveLength(1)
      expect(state.players[0].playerId).toBe('player-2')
    })

    it('存在しないプレイヤーIDを指定しても何も起こらない', () => {
      useRoomStore.getState().setPlayers([mockPlayer1])
      useRoomStore.getState().removePlayer('non-existent')

      expect(useRoomStore.getState().players).toHaveLength(1)
    })

    it('空配列から削除しようとしても何も起こらない', () => {
      useRoomStore.getState().removePlayer('player-1')

      expect(useRoomStore.getState().players).toEqual([])
    })
  })

  describe('setIsHost() アクション', () => {
    it('ホスト状態を true に設定できる', () => {
      useRoomStore.getState().setIsHost(true)

      expect(useRoomStore.getState().isHost).toBe(true)
    })

    it('ホスト状態を false に設定できる', () => {
      useRoomStore.getState().setIsHost(true)
      useRoomStore.getState().setIsHost(false)

      expect(useRoomStore.getState().isHost).toBe(false)
    })
  })

  describe('setIsPlayersLoaded() アクション', () => {
    it('プレイヤー読み込み完了状態を true に設定できる', () => {
      useRoomStore.getState().setIsPlayersLoaded(true)

      expect(useRoomStore.getState().isPlayersLoaded).toBe(true)
    })

    it('プレイヤー読み込み完了状態を false に設定できる', () => {
      useRoomStore.getState().setIsPlayersLoaded(true)
      useRoomStore.getState().setIsPlayersLoaded(false)

      expect(useRoomStore.getState().isPlayersLoaded).toBe(false)
    })
  })

  describe('reset() アクション', () => {
    it('全ての状態が初期化される', () => {
      // 状態を変更する
      useRoomStore.getState().setRooms([mockRoom])
      useRoomStore.getState().setCurrentRoom(mockRoom)
      useRoomStore.getState().setPlayers([mockPlayer1])
      useRoomStore.getState().setIsHost(true)
      useRoomStore.getState().setIsPlayersLoaded(true)

      // リセット
      useRoomStore.getState().reset()

      const state = useRoomStore.getState()
      expect(state.rooms).toEqual([])
      expect(state.currentRoom).toBeNull()
      expect(state.players).toEqual([])
      expect(state.isHost).toBe(false)
      expect(state.isPlayersLoaded).toBe(false)
    })
  })

  describe('状態遷移テスト', () => {
    it('ルーム参加フロー: ルーム一覧取得 → ルーム参加 → プレイヤー追加', () => {
      // ルーム一覧取得
      useRoomStore.getState().setRooms([mockRoom, mockRoom2])
      expect(useRoomStore.getState().rooms).toHaveLength(2)

      // ルーム参加
      useRoomStore.getState().setCurrentRoom(mockRoom)
      expect(useRoomStore.getState().currentRoom).toEqual(mockRoom)

      // プレイヤー追加（自分が参加したら初期プレイヤーとして追加）
      useRoomStore.getState().setPlayers([mockPlayer1])
      expect(useRoomStore.getState().players).toHaveLength(1)

      // 別のプレイヤーが参加
      useRoomStore.getState().addPlayer(mockPlayer2)
      expect(useRoomStore.getState().players).toHaveLength(2)
    })

    it('ルーム作成フロー: ルーム作成 → ホスト設定 → 自分を追加', () => {
      // ルーム作成・参加
      useRoomStore.getState().setCurrentRoom(mockRoom)

      // 自分がホストとして設定
      useRoomStore.getState().setIsHost(true)
      expect(useRoomStore.getState().isHost).toBe(true)

      // 自分をプレイヤーとして追加
      useRoomStore.getState().addPlayer(mockPlayer1)
      expect(useRoomStore.getState().players).toHaveLength(1)
    })

    it('ルーム退出フロー: ルーム参加 → 退出 → 状態クリア', () => {
      // ルーム参加
      useRoomStore.getState().setCurrentRoom(mockRoom)
      useRoomStore.getState().setPlayers([mockPlayer1, mockPlayer2])
      useRoomStore.getState().setIsHost(true)

      // ルーム退出
      useRoomStore.getState().setCurrentRoom(null)
      useRoomStore.getState().setPlayers([])
      useRoomStore.getState().setIsHost(false)

      const state = useRoomStore.getState()
      expect(state.currentRoom).toBeNull()
      expect(state.players).toEqual([])
      expect(state.isHost).toBe(false)
    })

    it('プレイヤー離脱フロー: 他プレイヤーが退出', () => {
      // 初期状態
      useRoomStore.getState().setPlayers([mockPlayer1, mockPlayer2, mockPlayer3])
      expect(useRoomStore.getState().players).toHaveLength(3)

      // player-2 が退出
      useRoomStore.getState().removePlayer('player-2')

      const state = useRoomStore.getState()
      expect(state.players).toHaveLength(2)
      expect(state.players.find((p) => p.playerId === 'player-2')).toBeUndefined()
    })
  })
})
