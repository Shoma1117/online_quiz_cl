/**
 * GameStore
 *
 * ゲーム状態を管理するZustand store
 */
import { create } from 'zustand'
import type { GamePhase, Role, Player, GameEndReason, WinnerTeam } from '@/types/websocket'

// =============================================================================
// 追加の型定義
// =============================================================================

export interface QAMessage {
  question: string
  playerNickName: string
  answer: 'はい' | 'いいえ' | 'わかりません'
}

export interface GameResult {
  reason: GameEndReason
  insiderId: string
  insiderNickName: string
  insiderCaught: boolean
  winnerTeam: WinnerTeam
  correctAnswer: string
}

// =============================================================================
// Store型定義
// =============================================================================

export interface GameState {
  phase: GamePhase
  role: Role | null
  topic: string | null
  timeRemaining: number
  qaMessages: QAMessage[]
  correctAnswer: string | null
  votablePlayers: Player[]
  myVote: string | null
  votes: Record<string, string[]> | null
  result: GameResult | null
}

export interface GameActions {
  setPhase: (phase: GamePhase) => void
  setRole: (role: Role) => void
  setTopic: (topic: string) => void
  setTimeRemaining: (timeRemaining: number) => void
  addQAMessage: (message: QAMessage) => void
  setCorrectAnswer: (answer: string) => void
  setVotablePlayers: (players: Player[]) => void
  setMyVote: (targetPlayerId: string) => void
  setVotes: (votes: Record<string, string[]>) => void
  setResult: (result: GameResult) => void
  reset: () => void
}

export type GameStore = GameState & GameActions

// =============================================================================
// 初期状態
// =============================================================================

const initialState: GameState = {
  phase: 'WAITING',
  role: null,
  topic: null,
  timeRemaining: 0,
  qaMessages: [],
  correctAnswer: null,
  votablePlayers: [],
  myVote: null,
  votes: null,
  result: null,
}

// =============================================================================
// Store実装
// =============================================================================

export const useGameStore = create<GameStore>((set) => ({
  ...initialState,

  setPhase: (phase: GamePhase) =>
    set({
      phase,
    }),

  setRole: (role: Role) =>
    set({
      role,
    }),

  setTopic: (topic: string) =>
    set({
      topic,
    }),

  setTimeRemaining: (timeRemaining: number) =>
    set({
      timeRemaining,
    }),

  addQAMessage: (message: QAMessage) =>
    set((state) => ({
      qaMessages: [...state.qaMessages, message],
    })),

  setCorrectAnswer: (answer: string) =>
    set({
      correctAnswer: answer,
    }),

  setVotablePlayers: (players: Player[]) =>
    set({
      votablePlayers: players,
    }),

  setMyVote: (targetPlayerId: string) =>
    set({
      myVote: targetPlayerId,
    }),

  setVotes: (votes: Record<string, string[]>) =>
    set({
      votes,
    }),

  setResult: (result: GameResult) =>
    set({
      result,
    }),

  reset: () => set(initialState),
}))
