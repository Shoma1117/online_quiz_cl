// Game Types
export type GamePhase =
  | 'WAITING'
  | 'ROLE_ASSIGNING'
  | 'QUESTIONING'
  | 'VOTING'
  | 'RESULTS'

export type Role = 'INSIDER' | 'CITIZEN' | 'NONE'

export type WinnerTeam = 'INSIDER' | 'CITIZEN'

// Player Types
export interface Player {
  playerId: string
  nickName: string
  isHost?: boolean
}

export interface GamePlayer extends Player {
  role?: Role
  hasVoted?: boolean
}

// Room Types
export interface Room {
  roomId: string
  roomName: string
  category: string
  hostName: string
  currentCount: number
  playerCount: number
}

// Message Types (Client → Server)
export interface SetNameMessage {
  type: 'SET_NAME'
  nickName: string
}

export interface CreateRoomMessage {
  type: 'CREATE_ROOM'
  roomName: string
  category: string
}

export interface JoinRoomMessage {
  type: 'JOIN_ROOM'
  roomId: string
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

export type ClientMessage =
  | SetNameMessage
  | CreateRoomMessage
  | JoinRoomMessage
  | { type: 'GET_ROOM_LIST' }
  | { type: 'LEAVE_ROOM' }
  | { type: 'START_GAME' }
  | AskQuestionMessage
  | SubmitAnswerMessage
  | VoteInsiderMessage
  | { type: 'RESTART_GAME' }

// Message Types (Server → Client)
export interface RoomListMessage {
  type: 'ROOM_LIST'
  rooms: Room[]
}

export interface RoleAssignedMessage {
  type: 'ROLE_ASSIGNED'
  role: Role
  topic?: string // Only for INSIDER
}

export interface LLMAnswerMessage {
  type: 'LLM_ANSWER'
  question: string
  answer: string
  playerNickName: string
}

export interface AnswerResultMessage {
  type: 'ANSWER_RESULT'
  correct: boolean
  playerNickName: string
  correctAnswer?: string
}

export interface VotingStartedMessage {
  type: 'VOTING_STARTED'
  timeLimit: number
  votablePlayers: Player[]
}

export interface GameEndedMessage {
  type: 'GAME_ENDED'
  insiderCaught: boolean
  winnerTeam: WinnerTeam
  insiderNickName: string
  insiderId: string
  votes: Record<string, string>
  reason: string
}

export type ServerMessage =
  | { type: 'NAME_SET' }
  | { type: 'ROOM_CREATED'; roomId: string; roomName: string }
  | RoomListMessage
  | { type: 'PLAYER_JOINED'; playerName: string; playerList: Player[] }
  | { type: 'PLAYER_LEFT'; playerName: string }
  | { type: 'LEFT_ROOM' }
  | { type: 'GAME_STARTED'; playerList: Player[] }
  | RoleAssignedMessage
  | LLMAnswerMessage
  | AnswerResultMessage
  | VotingStartedMessage
  | { type: 'VOTE_ACCEPTED'; playerId: string }
  | GameEndedMessage
  | { type: 'GAME_RESTARTED' }
  | { type: string; message?: string } // Error messages

// Chat Message
export interface ChatMessage {
  id: string
  type: 'question' | 'answer' | 'system' | 'result'
  playerName?: string
  content: string
  timestamp: number
}
