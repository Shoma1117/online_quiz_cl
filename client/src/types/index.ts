/**
 * Type Definitions Index
 *
 * このファイルはプロジェクト全体で使用する型定義を集約する。
 * WebSocketメッセージ型とクライアント側状態管理用型を提供する。
 *
 * @see docs/specs/client-tdd/data-model.md
 */

// =============================================================================
// WebSocket型（Re-export）
// =============================================================================

export * from './websocket'

// =============================================================================
// 接続状態（Connection State）
// =============================================================================

export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'error'

export interface ConnectionState {
  status: ConnectionStatus
  sessionId: string | null
  error: string | null
  reconnectAttempts: number
}

// =============================================================================
// ユーザー状態（User State）
// =============================================================================

export interface UserState {
  nickName: string | null
  isNameSet: boolean
}

// =============================================================================
// プレイヤー（ゲーム用拡張）
// =============================================================================

import type { Player, Role } from './websocket'

export interface GamePlayer extends Player {
  role: Role
  hasVoted: boolean
}

// =============================================================================
// ルーム状態（Room State）
// =============================================================================

import type { Room } from './websocket'

export interface RoomState {
  currentRoom: Room | null
  rooms: Room[]
  players: Player[]
  isHost: boolean
}

// =============================================================================
// ゲーム状態（Game State）
// =============================================================================

import type { GamePhase, GameEndReason, WinnerTeam } from './websocket'

export interface GameResult {
  insiderCaught: boolean
  winnerTeam: WinnerTeam
  insiderNickName: string
  insiderId: string
  reason: GameEndReason
}

export interface GameState {
  phase: GamePhase
  myRole: Role
  topic: string | null // インサイダーのみ
  timeRemaining: number
  qaMessages: QAMessage[]
  correctAnswer: string | null
  votablePlayers: Player[]
  myVote: string | null
  votes: Record<string, string[]> // 被投票者ID → 投票者ID[]
  result: GameResult | null
}

// =============================================================================
// Q&Aメッセージ
// =============================================================================

export type QAMessageType = 'question' | 'answer' | 'result'

export interface QAMessage {
  id: string
  type: QAMessageType
  playerName: string | null // 'answer' の場合は null
  content: string
  timestamp: number
}

// =============================================================================
// プレイヤーチャット
// =============================================================================

export interface PlayerChatMessage {
  id: string
  nickName: string
  message: string
  timestamp: number
}

export interface ChatState {
  messages: PlayerChatMessage[]
}
