/**
 * WebSocketメッセージハンドラテスト
 *
 * @see docs/specs/client-tdd/contracts/websocket-messages.ts
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import {
  handleServerMessage,
  createMessageHandlers,
  type MessageHandlers,
} from './handlers'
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
  ErrorCode,
} from '@/types/websocket'

describe('WebSocketメッセージハンドラ', () => {
  let handlers: MessageHandlers
  let mockCallbacks: {
    onNameSet: ReturnType<typeof vi.fn>
    onRoomList: ReturnType<typeof vi.fn>
    onRoomCreated: ReturnType<typeof vi.fn>
    onPlayerJoined: ReturnType<typeof vi.fn>
    onPlayerLeft: ReturnType<typeof vi.fn>
    onLeftRoom: ReturnType<typeof vi.fn>
    onRoomWillDelete: ReturnType<typeof vi.fn>
    onRoomDeleted: ReturnType<typeof vi.fn>
    onGameStarted: ReturnType<typeof vi.fn>
    onRoleAssigned: ReturnType<typeof vi.fn>
    onLLMAnswer: ReturnType<typeof vi.fn>
    onAnswerResult: ReturnType<typeof vi.fn>
    onVotingStarted: ReturnType<typeof vi.fn>
    onVoteAccepted: ReturnType<typeof vi.fn>
    onGameEnded: ReturnType<typeof vi.fn>
    onGameRestarted: ReturnType<typeof vi.fn>
    onChat: ReturnType<typeof vi.fn>
    onError: ReturnType<typeof vi.fn>
  }

  beforeEach(() => {
    mockCallbacks = {
      onNameSet: vi.fn(),
      onRoomList: vi.fn(),
      onRoomCreated: vi.fn(),
      onPlayerJoined: vi.fn(),
      onPlayerLeft: vi.fn(),
      onLeftRoom: vi.fn(),
      onRoomWillDelete: vi.fn(),
      onRoomDeleted: vi.fn(),
      onGameStarted: vi.fn(),
      onRoleAssigned: vi.fn(),
      onLLMAnswer: vi.fn(),
      onAnswerResult: vi.fn(),
      onVotingStarted: vi.fn(),
      onVoteAccepted: vi.fn(),
      onGameEnded: vi.fn(),
      onGameRestarted: vi.fn(),
      onChat: vi.fn(),
      onError: vi.fn(),
    }
    handlers = createMessageHandlers(mockCallbacks)
  })

  describe('createMessageHandlers', () => {
    it('ハンドラオブジェクトを作成する', () => {
      expect(handlers).toBeDefined()
      expect(typeof handlers.handle).toBe('function')
    })
  })

  describe('NAME_SET メッセージ', () => {
    it('NAME_SET メッセージを正しく処理する', () => {
      const message: NameSetMessage = {
        type: 'NAME_SET',
        nickName: 'TestUser',
      }

      handleServerMessage(message, handlers)

      expect(mockCallbacks.onNameSet).toHaveBeenCalledTimes(1)
      expect(mockCallbacks.onNameSet).toHaveBeenCalledWith(message)
    })
  })

  describe('ROOM_LIST メッセージ', () => {
    it('ROOM_LIST メッセージを正しく処理する', () => {
      const message: RoomListMessage = {
        type: 'ROOM_LIST',
        rooms: [
          {
            roomId: 'room-1',
            roomName: 'テストルーム',
            category: '動物',
            hostName: 'ホスト',
            playerCount: 4,
            currentCount: 2,
          },
        ],
      }

      handleServerMessage(message, handlers)

      expect(mockCallbacks.onRoomList).toHaveBeenCalledTimes(1)
      expect(mockCallbacks.onRoomList).toHaveBeenCalledWith(message)
    })

    it('空のルームリストを処理する', () => {
      const message: RoomListMessage = {
        type: 'ROOM_LIST',
        rooms: [],
      }

      handleServerMessage(message, handlers)

      expect(mockCallbacks.onRoomList).toHaveBeenCalledWith(message)
    })
  })

  describe('ROOM_CREATED メッセージ', () => {
    it('ROOM_CREATED メッセージを正しく処理する', () => {
      const message: RoomCreatedMessage = {
        type: 'ROOM_CREATED',
        roomId: 'new-room-123',
      }

      handleServerMessage(message, handlers)

      expect(mockCallbacks.onRoomCreated).toHaveBeenCalledTimes(1)
      expect(mockCallbacks.onRoomCreated).toHaveBeenCalledWith(message)
    })
  })

  describe('PLAYER_JOINED メッセージ', () => {
    it('PLAYER_JOINED メッセージを正しく処理する', () => {
      const message: PlayerJoinedMessage = {
        type: 'PLAYER_JOINED',
        nickName: '新規プレイヤー',
        playerList: ['ホスト', '新規プレイヤー'],
        currentCount: 2,
      }

      handleServerMessage(message, handlers)

      expect(mockCallbacks.onPlayerJoined).toHaveBeenCalledTimes(1)
      expect(mockCallbacks.onPlayerJoined).toHaveBeenCalledWith(message)
    })
  })

  describe('PLAYER_LEFT メッセージ', () => {
    it('PLAYER_LEFT メッセージを正しく処理する', () => {
      const message: PlayerLeftMessage = {
        type: 'PLAYER_LEFT',
        playerName: '退出プレイヤー',
      }

      handleServerMessage(message, handlers)

      expect(mockCallbacks.onPlayerLeft).toHaveBeenCalledTimes(1)
      expect(mockCallbacks.onPlayerLeft).toHaveBeenCalledWith(message)
    })
  })

  describe('LEFT_ROOM メッセージ', () => {
    it('LEFT_ROOM メッセージを正しく処理する', () => {
      const message: LeftRoomMessage = {
        type: 'LEFT_ROOM',
      }

      handleServerMessage(message, handlers)

      expect(mockCallbacks.onLeftRoom).toHaveBeenCalledTimes(1)
      expect(mockCallbacks.onLeftRoom).toHaveBeenCalledWith(message)
    })
  })

  describe('ROOM_WILL_DELETE メッセージ', () => {
    it('ROOM_WILL_DELETE メッセージを正しく処理する', () => {
      const message: RoomWillDeleteMessage = {
        type: 'ROOM_WILL_DELETE',
      }

      handleServerMessage(message, handlers)

      expect(mockCallbacks.onRoomWillDelete).toHaveBeenCalledTimes(1)
      expect(mockCallbacks.onRoomWillDelete).toHaveBeenCalledWith(message)
    })
  })

  describe('ROOM_DELETED メッセージ', () => {
    it('ROOM_DELETED メッセージを正しく処理する', () => {
      const message: RoomDeletedMessage = {
        type: 'ROOM_DELETED',
      }

      handleServerMessage(message, handlers)

      expect(mockCallbacks.onRoomDeleted).toHaveBeenCalledTimes(1)
      expect(mockCallbacks.onRoomDeleted).toHaveBeenCalledWith(message)
    })
  })

  describe('GAME_STARTED メッセージ', () => {
    it('GAME_STARTED メッセージを正しく処理する', () => {
      const message: GameStartedMessage = {
        type: 'GAME_STARTED',
      }

      handleServerMessage(message, handlers)

      expect(mockCallbacks.onGameStarted).toHaveBeenCalledTimes(1)
      expect(mockCallbacks.onGameStarted).toHaveBeenCalledWith(message)
    })
  })

  describe('ROLE_ASSIGNED メッセージ', () => {
    it('市民の役職割り当てを正しく処理する', () => {
      const message: RoleAssignedMessage = {
        type: 'ROLE_ASSIGNED',
        role: 'CITIZEN',
      }

      handleServerMessage(message, handlers)

      expect(mockCallbacks.onRoleAssigned).toHaveBeenCalledTimes(1)
      expect(mockCallbacks.onRoleAssigned).toHaveBeenCalledWith(message)
    })

    it('インサイダーの役職割り当て（お題付き）を正しく処理する', () => {
      const message: RoleAssignedMessage = {
        type: 'ROLE_ASSIGNED',
        role: 'INSIDER',
        topic: 'ライオン',
      }

      handleServerMessage(message, handlers)

      expect(mockCallbacks.onRoleAssigned).toHaveBeenCalledTimes(1)
      expect(mockCallbacks.onRoleAssigned).toHaveBeenCalledWith(message)
    })
  })

  describe('LLM_ANSWER メッセージ', () => {
    it('LLM_ANSWER メッセージを正しく処理する', () => {
      const message: LLMAnswerMessage = {
        type: 'LLM_ANSWER',
        question: 'それは動物ですか？',
        playerNickName: 'プレイヤー1',
        answer: 'はい',
      }

      handleServerMessage(message, handlers)

      expect(mockCallbacks.onLLMAnswer).toHaveBeenCalledTimes(1)
      expect(mockCallbacks.onLLMAnswer).toHaveBeenCalledWith(message)
    })

    it('「いいえ」の回答を正しく処理する', () => {
      const message: LLMAnswerMessage = {
        type: 'LLM_ANSWER',
        question: 'それは人工物ですか？',
        playerNickName: 'プレイヤー2',
        answer: 'いいえ',
      }

      handleServerMessage(message, handlers)

      expect(mockCallbacks.onLLMAnswer).toHaveBeenCalledWith(message)
    })

    it('「わかりません」の回答を正しく処理する', () => {
      const message: LLMAnswerMessage = {
        type: 'LLM_ANSWER',
        question: 'それは日本にいますか？',
        playerNickName: 'プレイヤー3',
        answer: 'わかりません',
      }

      handleServerMessage(message, handlers)

      expect(mockCallbacks.onLLMAnswer).toHaveBeenCalledWith(message)
    })
  })

  describe('ANSWER_RESULT メッセージ', () => {
    it('不正解の結果を正しく処理する', () => {
      const message: AnswerResultMessage = {
        type: 'ANSWER_RESULT',
        correct: false,
        playerId: 'player-1',
        playerNickName: 'プレイヤー1',
      }

      handleServerMessage(message, handlers)

      expect(mockCallbacks.onAnswerResult).toHaveBeenCalledTimes(1)
      expect(mockCallbacks.onAnswerResult).toHaveBeenCalledWith(message)
    })

    it('正解の結果（正解付き）を正しく処理する', () => {
      const message: AnswerResultMessage = {
        type: 'ANSWER_RESULT',
        correct: true,
        playerId: 'player-2',
        playerNickName: 'プレイヤー2',
        correctAnswer: 'ライオン',
      }

      handleServerMessage(message, handlers)

      expect(mockCallbacks.onAnswerResult).toHaveBeenCalledWith(message)
    })
  })

  describe('VOTING_STARTED メッセージ', () => {
    it('VOTING_STARTED メッセージを正しく処理する', () => {
      const message: VotingStartedMessage = {
        type: 'VOTING_STARTED',
        timeLimit: 60,
        votablePlayers: [
          { playerId: 'p1', nickName: 'プレイヤー1' },
          { playerId: 'p2', nickName: 'プレイヤー2' },
          { playerId: 'p3', nickName: 'プレイヤー3' },
        ],
      }

      handleServerMessage(message, handlers)

      expect(mockCallbacks.onVotingStarted).toHaveBeenCalledTimes(1)
      expect(mockCallbacks.onVotingStarted).toHaveBeenCalledWith(message)
    })
  })

  describe('VOTE_ACCEPTED メッセージ', () => {
    it('VOTE_ACCEPTED メッセージを正しく処理する', () => {
      const message: VoteAcceptedMessage = {
        type: 'VOTE_ACCEPTED',
        targetPlayerId: 'player-2',
      }

      handleServerMessage(message, handlers)

      expect(mockCallbacks.onVoteAccepted).toHaveBeenCalledTimes(1)
      expect(mockCallbacks.onVoteAccepted).toHaveBeenCalledWith(message)
    })
  })

  describe('GAME_ENDED メッセージ', () => {
    it('市民勝利のゲーム終了を正しく処理する', () => {
      const message: GameEndedMessage = {
        type: 'GAME_ENDED',
        reason: 'VOTING_COMPLETED',
        votes: {
          'player-2': ['player-1', 'player-3'],
        },
        insiderId: 'player-2',
        insiderNickName: 'インサイダー',
        insiderCaught: true,
        winnerTeam: 'CITIZEN',
        correctAnswer: 'ライオン',
      }

      handleServerMessage(message, handlers)

      expect(mockCallbacks.onGameEnded).toHaveBeenCalledTimes(1)
      expect(mockCallbacks.onGameEnded).toHaveBeenCalledWith(message)
    })

    it('インサイダー勝利のゲーム終了を正しく処理する', () => {
      const message: GameEndedMessage = {
        type: 'GAME_ENDED',
        reason: 'VOTING_COMPLETED',
        votes: {
          'player-1': ['player-2', 'player-3'],
        },
        insiderId: 'player-2',
        insiderNickName: 'インサイダー',
        insiderCaught: false,
        winnerTeam: 'INSIDER',
        correctAnswer: 'ライオン',
      }

      handleServerMessage(message, handlers)

      expect(mockCallbacks.onGameEnded).toHaveBeenCalledWith(message)
    })

    it('タイムリミットによるゲーム終了を正しく処理する', () => {
      const message: GameEndedMessage = {
        type: 'GAME_ENDED',
        reason: 'TIME_LIMIT',
        insiderId: 'player-2',
        insiderNickName: 'インサイダー',
        insiderCaught: false,
        winnerTeam: 'INSIDER',
        correctAnswer: 'ライオン',
      }

      handleServerMessage(message, handlers)

      expect(mockCallbacks.onGameEnded).toHaveBeenCalledWith(message)
    })
  })

  describe('GAME_RESTARTED メッセージ', () => {
    it('GAME_RESTARTED メッセージを正しく処理する', () => {
      const message: GameRestartedMessage = {
        type: 'GAME_RESTARTED',
        roomId: 'room-123',
      }

      handleServerMessage(message, handlers)

      expect(mockCallbacks.onGameRestarted).toHaveBeenCalledTimes(1)
      expect(mockCallbacks.onGameRestarted).toHaveBeenCalledWith(message)
    })
  })

  describe('chat メッセージ', () => {
    it('chat メッセージを正しく処理する', () => {
      const message: ServerChatMessage = {
        type: 'chat',
        nickName: 'プレイヤー1',
        message: 'こんにちは！',
      }

      handleServerMessage(message, handlers)

      expect(mockCallbacks.onChat).toHaveBeenCalledTimes(1)
      expect(mockCallbacks.onChat).toHaveBeenCalledWith(message)
    })
  })

  describe('エラーメッセージ', () => {
    const errorCodes: ErrorCode[] = [
      'ROOM_NOT_FOUND',
      'ROOM_MAX_PLAYERS',
      'NOT_HOST',
      'NOT_IN_ROOM',
      'YOU_IN_ROOM',
      'NOT_SET_NAME',
      'INSUFFICIENT_PLAYERS',
      'NOT_QUESTIONING_PHASE',
      'ALREADY_ANSWERED',
      'EMPTY_ANSWER',
      'NOT_VOTING_PHASE',
      'INVALID_VOTE_TARGET',
      'ALREADY_VOTED',
    ]

    errorCodes.forEach((code) => {
      it(`${code} エラーを正しく処理する`, () => {
        const message: ErrorMessage = {
          type: code,
          message: `テストエラーメッセージ: ${code}`,
        }

        handleServerMessage(message, handlers)

        expect(mockCallbacks.onError).toHaveBeenCalledTimes(1)
        expect(mockCallbacks.onError).toHaveBeenCalledWith(message)
      })
    })
  })

  describe('未知のメッセージタイプ', () => {
    it('未知のメッセージタイプを安全に処理する', () => {
      const message = {
        type: 'UNKNOWN_TYPE',
        data: 'some data',
      } as unknown as ServerMessage

      // エラーをスローしないことを確認
      expect(() => handleServerMessage(message, handlers)).not.toThrow()
    })

    it('未知のメッセージタイプでは何も呼ばれない', () => {
      const message = {
        type: 'UNKNOWN_TYPE',
      } as unknown as ServerMessage

      handleServerMessage(message, handlers)

      // どのコールバックも呼ばれないことを確認
      Object.values(mockCallbacks).forEach((callback) => {
        expect(callback).not.toHaveBeenCalled()
      })
    })
  })

  describe('オプショナルコールバック', () => {
    it('コールバックが未定義でもエラーにならない', () => {
      const partialHandlers = createMessageHandlers({})

      const message: NameSetMessage = {
        type: 'NAME_SET',
        nickName: 'TestUser',
      }

      expect(() => handleServerMessage(message, partialHandlers)).not.toThrow()
    })

    it('一部のコールバックのみ指定できる', () => {
      const onNameSet = vi.fn()
      const partialHandlers = createMessageHandlers({ onNameSet })

      const message: NameSetMessage = {
        type: 'NAME_SET',
        nickName: 'TestUser',
      }

      handleServerMessage(message, partialHandlers)

      expect(onNameSet).toHaveBeenCalledWith(message)
    })
  })

  describe('handleメソッド', () => {
    it('handlers.handleメソッドでメッセージを処理できる', () => {
      const message: NameSetMessage = {
        type: 'NAME_SET',
        nickName: 'TestUser',
      }

      handlers.handle(message)

      expect(mockCallbacks.onNameSet).toHaveBeenCalledTimes(1)
      expect(mockCallbacks.onNameSet).toHaveBeenCalledWith(message)
    })
  })

  describe('callbacksが未定義の場合', () => {
    it('callbacksがundefinedでも安全に処理する', () => {
      const handlersWithoutCallbacks = {
        handle: () => {},
        callbacks: undefined as unknown as MessageCallbacks,
      }

      const message: NameSetMessage = {
        type: 'NAME_SET',
        nickName: 'TestUser',
      }

      expect(() =>
        handleServerMessage(message, handlersWithoutCallbacks)
      ).not.toThrow()
    })
  })
})
