/**
 * ConnectionStore
 *
 * WebSocket接続状態を管理するZustand store
 */
import { create } from 'zustand'

export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'error'

export interface ConnectionState {
  status: ConnectionStatus
  error: string | null
  reconnectAttempts: number
}

export interface ConnectionActions {
  connect: () => void
  setConnected: () => void
  setError: (error: string) => void
  disconnect: () => void
  incrementReconnectAttempts: () => void
  reset: () => void
}

export type ConnectionStore = ConnectionState & ConnectionActions

const initialState: ConnectionState = {
  status: 'disconnected',
  error: null,
  reconnectAttempts: 0,
}

export const useConnectionStore = create<ConnectionStore>((set) => ({
  ...initialState,

  connect: () =>
    set({
      status: 'connecting',
      error: null,
    }),

  setConnected: () =>
    set({
      status: 'connected',
      error: null,
      reconnectAttempts: 0,
    }),

  setError: (error: string) =>
    set({
      status: 'error',
      error,
    }),

  disconnect: () =>
    set({
      status: 'disconnected',
      error: null,
    }),

  incrementReconnectAttempts: () =>
    set((state) => ({
      reconnectAttempts: state.reconnectAttempts + 1,
    })),

  reset: () => set(initialState),
}))
