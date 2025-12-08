/**
 * WebSocket API Contract
 *
 * このファイルはクライアント-サーバー間のWebSocketメッセージ型を定義する。
 * サーバー（C++）のAPI仕様に基づく。
 *
 * @see /mnt/c/Online_Quiz/docs/API_REFERENCE.md
 */

// =============================================================================
// 共通型
// =============================================================================

export type GamePhase =
  | 'WAITING'
  | 'ROLE_ASSIGNING'
  | 'QUESTIONING'
  | 'VOTING'
  | 'RESULTS'

export type Role = 'INSIDER' | 'CITIZEN' | 'NONE'

export type WinnerTeam = 'INSIDER' | 'CITIZEN'

export type Category = string // カスタムカテゴリ対応（デフォルト: '動物', '食べ物', '日用品', '場所'）

export type GameEndReason = 'VOTING_COMPLETED' | 'TIME_LIMIT' | 'VOTING_TIMEOUT'

// =============================================================================
// エンティティ型
// =============================================================================

export interface Player {
  playerId: string
  nickName: string
  isHost?: boolean
}

export interface Room {
  roomId: string
  roomName: string
  category: Category
  hostName: string
  playerCount: number
  currentCount?: number
}

// =============================================================================
// Client → Server Messages
// =============================================================================

export interface SetNameMessage {
  type: 'SET_NAME'
  nickName: string
}

export interface GetRoomListMessage {
  type: 'GET_ROOM_LIST'
}

export interface CreateRoomMessage {
  type: 'CREATE_ROOM'
  roomName: string
  category: Category
}

export interface JoinRoomMessage {
  type: 'JOIN_ROOM'
  roomId: string
}

export interface LeaveRoomMessage {
  type: 'LEAVE_ROOM'
}

export interface DeleteRoomMessage {
  type: 'DELETE_ROOM'
}

export interface StartGameMessage {
  type: 'START_GAME'
}

export interface RestartGameMessage {
  type: 'RESTART_GAME'
}

export interface AskQuestionMessage {
  type: 'ASK_QUESTION'
  question: string
}

export interface SubmitAnswerMessage {
  type: 'SUBMIT_ANSWER'
  answer: string
}

export interface VoteInsiderMessage {
  type: 'VOTE_INSIDER'
  targetPlayerId: string
}

export interface ChatMessage {
  type: 'chat'
  message: string
}

export type ClientMessage =
  | SetNameMessage
  | GetRoomListMessage
  | CreateRoomMessage
  | JoinRoomMessage
  | LeaveRoomMessage
  | DeleteRoomMessage
  | StartGameMessage
  | RestartGameMessage
  | AskQuestionMessage
  | SubmitAnswerMessage
  | VoteInsiderMessage
  | ChatMessage

// =============================================================================
// Server → Client Messages
// =============================================================================

export interface NameSetMessage {
  type: 'NAME_SET'
  nickName: string
}

export interface RoomListMessage {
  type: 'ROOM_LIST'
  rooms: Room[]
}

export interface RoomCreatedMessage {
  type: 'ROOM_CREATED'
  roomId: string
}

export interface PlayerJoinedMessage {
  type: 'PLAYER_JOINED'
  nickName: string
  playerList: string[]
  currentCount: number
}

export interface PlayerLeftMessage {
  type: 'PLAYER_LEFT'
  playerName: string
}

export interface LeftRoomMessage {
  type: 'LEFT_ROOM'
}

export interface RoomWillDeleteMessage {
  type: 'ROOM_WILL_DELETE'
}

export interface RoomDeletedMessage {
  type: 'ROOM_DELETED'
}

export interface GameStartedMessage {
  type: 'GAME_STARTED'
}

export interface RoleAssignedMessage {
  type: 'ROLE_ASSIGNED'
  role: Role
  topic?: string // インサイダーのみ
}

export interface LLMAnswerMessage {
  type: 'LLM_ANSWER'
  question: string
  playerNickName: string
  answer: 'はい' | 'いいえ' | 'わかりません'
}

export interface AnswerResultMessage {
  type: 'ANSWER_RESULT'
  correct: boolean
  playerId: string
  playerNickName: string
  correctAnswer?: string // 正解時のみ
}

export interface VotingStartedMessage {
  type: 'VOTING_STARTED'
  timeLimit: number
  votablePlayers: Player[]
}

export interface VoteAcceptedMessage {
  type: 'VOTE_ACCEPTED'
  targetPlayerId: string
}

export interface GameEndedMessage {
  type: 'GAME_ENDED'
  reason: GameEndReason
  votes?: Record<string, string[]> // 被投票者ID → 投票者ID[]
  insiderId: string
  insiderNickName: string
  insiderCaught: boolean
  winnerTeam: WinnerTeam
  correctAnswer: string
}

export interface GameRestartedMessage {
  type: 'GAME_RESTARTED'
  roomId: string
}

export interface ServerChatMessage {
  type: 'chat'
  nickName: string
  message: string
}

export type ServerMessage =
  | NameSetMessage
  | RoomListMessage
  | RoomCreatedMessage
  | PlayerJoinedMessage
  | PlayerLeftMessage
  | LeftRoomMessage
  | RoomWillDeleteMessage
  | RoomDeletedMessage
  | GameStartedMessage
  | RoleAssignedMessage
  | LLMAnswerMessage
  | AnswerResultMessage
  | VotingStartedMessage
  | VoteAcceptedMessage
  | GameEndedMessage
  | GameRestartedMessage
  | ServerChatMessage
  | ErrorMessage

// =============================================================================
// Error Messages
// =============================================================================

export type ErrorCode =
  | 'ROOM_NOT_FOUND'
  | 'ROOM_MAX_PLAYERS'
  | 'NOT_HOST'
  | 'NOT_IN_ROOM'
  | 'YOU_IN_ROOM'
  | 'NOT_SET_NAME'
  | 'INSUFFICIENT_PLAYERS'
  | 'NOT_QUESTIONING_PHASE'
  | 'ALREADY_ANSWERED'
  | 'EMPTY_ANSWER'
  | 'NOT_VOTING_PHASE'
  | 'INVALID_VOTE_TARGET'
  | 'ALREADY_VOTED'

export interface ErrorMessage {
  type: ErrorCode
  message: string
}

export const ERROR_MESSAGES: Record<ErrorCode, string> = {
  ROOM_NOT_FOUND: '部屋が見つかりません',
  ROOM_MAX_PLAYERS: '部屋が満員です',
  NOT_HOST: 'ホストのみ実行できます',
  NOT_IN_ROOM: 'ルームに参加していません',
  YOU_IN_ROOM: '既にルームに参加しています',
  NOT_SET_NAME: 'ニックネームを設定してください',
  INSUFFICIENT_PLAYERS: 'プレイヤーが不足しています（3人以上必要）',
  NOT_QUESTIONING_PHASE: '質問フェーズではありません',
  ALREADY_ANSWERED: '既に正解が出ています',
  EMPTY_ANSWER: '回答を入力してください',
  NOT_VOTING_PHASE: '投票フェーズではありません',
  INVALID_VOTE_TARGET: '無効な投票対象です',
  ALREADY_VOTED: '既に投票済みです',
}

// =============================================================================
// Type Guards
// =============================================================================

export function isErrorMessage(msg: ServerMessage): msg is ErrorMessage {
  return Object.keys(ERROR_MESSAGES).includes(msg.type as string)
}

export function isServerChatMessage(msg: ServerMessage): msg is ServerChatMessage {
  return msg.type === 'chat' && 'nickName' in msg
}
