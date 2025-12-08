/**
 * WebSocketメッセージハンドラ
 *
 * サーバーから受信したメッセージを適切なコールバックにディスパッチする。
 *
 * @see docs/specs/client-tdd/contracts/websocket-messages.ts
 */
import type {
  ServerMessage,
  NameSetMessage,
  RoomListMessage,
  RoomCreatedMessage,
  PlayerJoinedMessage,
  PlayerLeftMessage,
  LeftRoomMessage,
  RoomWillDeleteMessage,
  RoomDeletedMessage,
  GameStartedMessage,
  RoleAssignedMessage,
  LLMAnswerMessage,
  AnswerResultMessage,
  VotingStartedMessage,
  VoteAcceptedMessage,
  GameEndedMessage,
  GameRestartedMessage,
  ServerChatMessage,
  ErrorMessage,
} from '@/types/websocket'
import { isErrorMessage, isServerChatMessage } from '@/types/websocket'

/**
 * メッセージハンドラコールバック型
 */
export interface MessageCallbacks {
  onNameSet?: (message: NameSetMessage) => void
  onRoomList?: (message: RoomListMessage) => void
  onRoomCreated?: (message: RoomCreatedMessage) => void
  onPlayerJoined?: (message: PlayerJoinedMessage) => void
  onPlayerLeft?: (message: PlayerLeftMessage) => void
  onLeftRoom?: (message: LeftRoomMessage) => void
  onRoomWillDelete?: (message: RoomWillDeleteMessage) => void
  onRoomDeleted?: (message: RoomDeletedMessage) => void
  onGameStarted?: (message: GameStartedMessage) => void
  onRoleAssigned?: (message: RoleAssignedMessage) => void
  onLLMAnswer?: (message: LLMAnswerMessage) => void
  onAnswerResult?: (message: AnswerResultMessage) => void
  onVotingStarted?: (message: VotingStartedMessage) => void
  onVoteAccepted?: (message: VoteAcceptedMessage) => void
  onGameEnded?: (message: GameEndedMessage) => void
  onGameRestarted?: (message: GameRestartedMessage) => void
  onChat?: (message: ServerChatMessage) => void
  onError?: (message: ErrorMessage) => void
}

/**
 * メッセージハンドラインターフェース
 */
export interface MessageHandlers {
  handle: (message: ServerMessage) => void
  callbacks: MessageCallbacks
}

/**
 * メッセージハンドラを作成する
 */
export function createMessageHandlers(
  callbacks: MessageCallbacks
): MessageHandlers {
  const handlers: MessageHandlers = {
    callbacks,
    handle: (message: ServerMessage) => {
      handleServerMessage(message, handlers)
    },
  }
  return handlers
}

/**
 * サーバーメッセージをハンドルする
 */
export function handleServerMessage(
  message: ServerMessage,
  handlers: MessageHandlers
): void {
  const cbs = handlers.callbacks

  if (!cbs) {
    return
  }

  // エラーメッセージの処理
  if (isErrorMessage(message)) {
    cbs.onError?.(message)
    return
  }

  // チャットメッセージの処理
  if (isServerChatMessage(message)) {
    cbs.onChat?.(message)
    return
  }

  // 通常メッセージの処理
  switch (message.type) {
    case 'NAME_SET':
      cbs.onNameSet?.(message)
      break
    case 'ROOM_LIST':
      cbs.onRoomList?.(message)
      break
    case 'ROOM_CREATED':
      cbs.onRoomCreated?.(message)
      break
    case 'PLAYER_JOINED':
      cbs.onPlayerJoined?.(message)
      break
    case 'PLAYER_LEFT':
      cbs.onPlayerLeft?.(message)
      break
    case 'LEFT_ROOM':
      cbs.onLeftRoom?.(message)
      break
    case 'ROOM_WILL_DELETE':
      cbs.onRoomWillDelete?.(message)
      break
    case 'ROOM_DELETED':
      cbs.onRoomDeleted?.(message)
      break
    case 'GAME_STARTED':
      cbs.onGameStarted?.(message)
      break
    case 'ROLE_ASSIGNED':
      cbs.onRoleAssigned?.(message)
      break
    case 'LLM_ANSWER':
      cbs.onLLMAnswer?.(message)
      break
    case 'ANSWER_RESULT':
      cbs.onAnswerResult?.(message)
      break
    case 'VOTING_STARTED':
      cbs.onVotingStarted?.(message)
      break
    case 'VOTE_ACCEPTED':
      cbs.onVoteAccepted?.(message)
      break
    case 'GAME_ENDED':
      cbs.onGameEnded?.(message)
      break
    case 'GAME_RESTARTED':
      cbs.onGameRestarted?.(message)
      break
    default:
      // 未知のメッセージタイプは無視
      break
  }
}
