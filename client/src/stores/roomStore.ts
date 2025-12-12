/**
 * RoomStore
 *
 * ルーム情報を管理するZustand store
 */
import { create } from 'zustand'
import type { Room, Player } from '@/types/websocket'

export interface RoomState {
  rooms: Room[]
  currentRoom: Room | null
  players: Player[]
  isHost: boolean
  isPlayersLoaded: boolean
}

export interface RoomActions {
  setRooms: (rooms: Room[]) => void
  setCurrentRoom: (room: Room | null) => void
  setPlayers: (players: Player[]) => void
  addPlayer: (player: Player) => void
  removePlayer: (playerId: string) => void
  setIsHost: (isHost: boolean) => void
  setIsPlayersLoaded: (isPlayersLoaded: boolean) => void
  reset: () => void
}

export type RoomStore = RoomState & RoomActions

const initialState: RoomState = {
  rooms: [],
  currentRoom: null,
  players: [],
  isHost: false,
  isPlayersLoaded: false,
}

export const useRoomStore = create<RoomStore>((set) => ({
  ...initialState,

  setRooms: (rooms: Room[]) =>
    set({
      rooms,
    }),

  setCurrentRoom: (room: Room | null) =>
    set({
      currentRoom: room,
    }),

  setPlayers: (players: Player[]) =>
    set({
      players,
    }),

  addPlayer: (player: Player) =>
    set((state) => {
      // 既に存在するプレイヤーは追加しない
      const exists = state.players.some((p) => p.playerId === player.playerId)
      if (exists) {
        return state
      }
      return {
        players: [...state.players, player],
      }
    }),

  removePlayer: (playerId: string) =>
    set((state) => ({
      players: state.players.filter((p) => p.playerId !== playerId),
    })),

  setIsHost: (isHost: boolean) =>
    set({
      isHost,
    }),

  setIsPlayersLoaded: (isPlayersLoaded: boolean) =>
    set({
      isPlayersLoaded,
    }),

  reset: () => set(initialState),
}))

// E2Eテスト用: ブラウザ環境でストアをwindowに公開
if (typeof window !== 'undefined') {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ;(window as any).__roomStore = useRoomStore
}
