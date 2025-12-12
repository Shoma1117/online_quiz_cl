/**
 * GameStore テスト
 *
 * ゲーム状態を管理するZustand storeのテスト
 */
import { describe, it, expect, beforeEach } from 'vitest'
import { useGameStore } from './gameStore'
import type { Player, VotingStartedMessage } from '@/types/websocket'
import type { QAMessage, GameResult, AnswerResult } from './gameStore'

// テスト用のモックデータ
const mockPlayer1: Player = {
  playerId: 'player-1',
  nickName: 'プレイヤー1',
  isHost: false,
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

const mockQAMessage1: QAMessage = {
  question: 'それは生き物ですか？',
  playerNickName: 'プレイヤー1',
  answer: 'はい',
}

const mockQAMessage2: QAMessage = {
  question: 'それは動物ですか？',
  playerNickName: 'プレイヤー2',
  answer: 'はい',
}

const mockGameResult: GameResult = {
  reason: 'VOTING_COMPLETED',
  insiderId: 'player-2',
  insiderNickName: 'プレイヤー2',
  insiderCaught: true,
  winnerTeam: 'CITIZEN',
  correctAnswer: '犬',
}

const mockAnswerResult: AnswerResult = {
  correct: true,
  playerId: 'player-1',
  playerNickName: 'プレイヤー1',
  correctAnswer: '犬',
}

const mockVotingStartedMessage: VotingStartedMessage = {
  type: 'VOTING_STARTED',
  timeLimit: 60,
  votablePlayers: [mockPlayer1, mockPlayer2, mockPlayer3],
}

describe('GameStore', () => {
  beforeEach(() => {
    // 各テスト前にstoreをリセット
    useGameStore.getState().reset()
  })

  describe('初期状態', () => {
    it('初期状態で phase は WAITING である', () => {
      const state = useGameStore.getState()

      expect(state.phase).toBe('WAITING')
    })

    it('初期状態で role は null である', () => {
      const state = useGameStore.getState()

      expect(state.role).toBeNull()
    })

    it('初期状態で topic は null である', () => {
      const state = useGameStore.getState()

      expect(state.topic).toBeNull()
    })

    it('初期状態で timeRemaining は 0 である', () => {
      const state = useGameStore.getState()

      expect(state.timeRemaining).toBe(0)
    })

    it('初期状態で qaMessages は空配列である', () => {
      const state = useGameStore.getState()

      expect(state.qaMessages).toEqual([])
    })

    it('初期状態で correctAnswer は null である', () => {
      const state = useGameStore.getState()

      expect(state.correctAnswer).toBeNull()
    })

    it('初期状態で votablePlayers は空配列である', () => {
      const state = useGameStore.getState()

      expect(state.votablePlayers).toEqual([])
    })

    it('初期状態で myVote は null である', () => {
      const state = useGameStore.getState()

      expect(state.myVote).toBeNull()
    })

    it('初期状態で votes は null である', () => {
      const state = useGameStore.getState()

      expect(state.votes).toBeNull()
    })

    it('初期状態で result は null である', () => {
      const state = useGameStore.getState()

      expect(state.result).toBeNull()
    })

    it('初期状態で lastAnswerResult は null である', () => {
      const state = useGameStore.getState()

      expect(state.lastAnswerResult).toBeNull()
    })

    it('初期状態で pendingVotingStart は null である', () => {
      const state = useGameStore.getState()

      expect(state.pendingVotingStart).toBeNull()
    })
  })

  describe('setPhase() アクション', () => {
    it('フェーズを ROLE_ASSIGNING に設定できる', () => {
      useGameStore.getState().setPhase('ROLE_ASSIGNING')

      expect(useGameStore.getState().phase).toBe('ROLE_ASSIGNING')
    })

    it('フェーズを QUESTIONING に設定できる', () => {
      useGameStore.getState().setPhase('QUESTIONING')

      expect(useGameStore.getState().phase).toBe('QUESTIONING')
    })

    it('フェーズを VOTING に設定できる', () => {
      useGameStore.getState().setPhase('VOTING')

      expect(useGameStore.getState().phase).toBe('VOTING')
    })

    it('フェーズを RESULTS に設定できる', () => {
      useGameStore.getState().setPhase('RESULTS')

      expect(useGameStore.getState().phase).toBe('RESULTS')
    })

    it('フェーズを WAITING に戻すことができる', () => {
      useGameStore.getState().setPhase('QUESTIONING')
      useGameStore.getState().setPhase('WAITING')

      expect(useGameStore.getState().phase).toBe('WAITING')
    })
  })

  describe('setRole() アクション', () => {
    it('役職を CITIZEN に設定できる', () => {
      useGameStore.getState().setRole('CITIZEN')

      expect(useGameStore.getState().role).toBe('CITIZEN')
    })

    it('役職を INSIDER に設定できる', () => {
      useGameStore.getState().setRole('INSIDER')

      expect(useGameStore.getState().role).toBe('INSIDER')
    })

    it('役職を NONE に設定できる', () => {
      useGameStore.getState().setRole('NONE')

      expect(useGameStore.getState().role).toBe('NONE')
    })
  })

  describe('setTopic() アクション', () => {
    it('お題を設定できる', () => {
      useGameStore.getState().setTopic('犬')

      expect(useGameStore.getState().topic).toBe('犬')
    })

    it('お題を別の値に変更できる', () => {
      useGameStore.getState().setTopic('犬')
      useGameStore.getState().setTopic('猫')

      expect(useGameStore.getState().topic).toBe('猫')
    })

    it('空文字列も設定できる', () => {
      useGameStore.getState().setTopic('')

      expect(useGameStore.getState().topic).toBe('')
    })
  })

  describe('setTimeRemaining() アクション', () => {
    it('残り時間を設定できる', () => {
      useGameStore.getState().setTimeRemaining(180)

      expect(useGameStore.getState().timeRemaining).toBe(180)
    })

    it('残り時間を0に設定できる', () => {
      useGameStore.getState().setTimeRemaining(180)
      useGameStore.getState().setTimeRemaining(0)

      expect(useGameStore.getState().timeRemaining).toBe(0)
    })

    it('残り時間をカウントダウンできる', () => {
      useGameStore.getState().setTimeRemaining(180)
      useGameStore.getState().setTimeRemaining(179)
      useGameStore.getState().setTimeRemaining(178)

      expect(useGameStore.getState().timeRemaining).toBe(178)
    })
  })

  describe('addQAMessage() アクション', () => {
    it('Q&Aメッセージを追加できる', () => {
      useGameStore.getState().addQAMessage(mockQAMessage1)

      const state = useGameStore.getState()
      expect(state.qaMessages).toHaveLength(1)
      expect(state.qaMessages[0]).toEqual(mockQAMessage1)
    })

    it('複数のQ&Aメッセージを順番に追加できる', () => {
      useGameStore.getState().addQAMessage(mockQAMessage1)
      useGameStore.getState().addQAMessage(mockQAMessage2)

      const state = useGameStore.getState()
      expect(state.qaMessages).toHaveLength(2)
      expect(state.qaMessages[0]).toEqual(mockQAMessage1)
      expect(state.qaMessages[1]).toEqual(mockQAMessage2)
    })

    it('わかりません の回答も追加できる', () => {
      const unknownMessage: QAMessage = {
        question: 'それは食べられますか？',
        playerNickName: 'プレイヤー3',
        answer: 'わかりません',
      }
      useGameStore.getState().addQAMessage(unknownMessage)

      expect(useGameStore.getState().qaMessages[0].answer).toBe('わかりません')
    })

    it('いいえ の回答も追加できる', () => {
      const noMessage: QAMessage = {
        question: 'それは植物ですか？',
        playerNickName: 'プレイヤー1',
        answer: 'いいえ',
      }
      useGameStore.getState().addQAMessage(noMessage)

      expect(useGameStore.getState().qaMessages[0].answer).toBe('いいえ')
    })
  })

  describe('setCorrectAnswer() アクション', () => {
    it('正解を設定できる', () => {
      useGameStore.getState().setCorrectAnswer('犬')

      expect(useGameStore.getState().correctAnswer).toBe('犬')
    })

    it('正解を別の値に変更できる', () => {
      useGameStore.getState().setCorrectAnswer('犬')
      useGameStore.getState().setCorrectAnswer('猫')

      expect(useGameStore.getState().correctAnswer).toBe('猫')
    })
  })

  describe('setVotablePlayers() アクション', () => {
    it('投票対象プレイヤーを設定できる', () => {
      useGameStore.getState().setVotablePlayers([mockPlayer1, mockPlayer2, mockPlayer3])

      const state = useGameStore.getState()
      expect(state.votablePlayers).toHaveLength(3)
      expect(state.votablePlayers[0]).toEqual(mockPlayer1)
    })

    it('空配列を設定できる', () => {
      useGameStore.getState().setVotablePlayers([mockPlayer1])
      useGameStore.getState().setVotablePlayers([])

      expect(useGameStore.getState().votablePlayers).toEqual([])
    })

    it('投票対象プレイヤーを上書きできる', () => {
      useGameStore.getState().setVotablePlayers([mockPlayer1])
      useGameStore.getState().setVotablePlayers([mockPlayer2, mockPlayer3])

      const state = useGameStore.getState()
      expect(state.votablePlayers).toHaveLength(2)
      expect(state.votablePlayers[0]).toEqual(mockPlayer2)
    })
  })

  describe('setMyVote() アクション', () => {
    it('自分の投票を設定できる', () => {
      useGameStore.getState().setMyVote('player-2')

      expect(useGameStore.getState().myVote).toBe('player-2')
    })

    it('投票を変更できる', () => {
      useGameStore.getState().setMyVote('player-2')
      useGameStore.getState().setMyVote('player-3')

      expect(useGameStore.getState().myVote).toBe('player-3')
    })
  })

  describe('setVotes() アクション', () => {
    it('投票結果を設定できる', () => {
      const votes = {
        'player-2': ['player-1', 'player-3'],
        'player-1': ['player-2'],
      }
      useGameStore.getState().setVotes(votes)

      const state = useGameStore.getState()
      expect(state.votes).toEqual(votes)
      expect(state.votes!['player-2']).toHaveLength(2)
    })

    it('空の投票結果を設定できる', () => {
      useGameStore.getState().setVotes({})

      expect(useGameStore.getState().votes).toEqual({})
    })
  })

  describe('setLastAnswerResult() アクション', () => {
    it('回答結果を設定できる', () => {
      useGameStore.getState().setLastAnswerResult(mockAnswerResult)

      const state = useGameStore.getState()
      expect(state.lastAnswerResult).toEqual(mockAnswerResult)
    })

    it('正解の回答結果を設定できる', () => {
      useGameStore.getState().setLastAnswerResult(mockAnswerResult)

      expect(useGameStore.getState().lastAnswerResult?.correct).toBe(true)
      expect(useGameStore.getState().lastAnswerResult?.correctAnswer).toBe('犬')
    })

    it('不正解の回答結果を設定できる', () => {
      const incorrectResult: AnswerResult = {
        correct: false,
        playerId: 'player-1',
        playerNickName: 'プレイヤー1',
      }
      useGameStore.getState().setLastAnswerResult(incorrectResult)

      expect(useGameStore.getState().lastAnswerResult?.correct).toBe(false)
      expect(useGameStore.getState().lastAnswerResult?.correctAnswer).toBeUndefined()
    })
  })

  describe('clearLastAnswerResult() アクション', () => {
    it('回答結果をクリアできる', () => {
      useGameStore.getState().setLastAnswerResult(mockAnswerResult)
      useGameStore.getState().clearLastAnswerResult()

      expect(useGameStore.getState().lastAnswerResult).toBeNull()
    })
  })

  describe('setPendingVotingStart() アクション', () => {
    it('保留中のVOTING_STARTEDメッセージを設定できる', () => {
      useGameStore.getState().setPendingVotingStart(mockVotingStartedMessage)

      const state = useGameStore.getState()
      expect(state.pendingVotingStart).toEqual(mockVotingStartedMessage)
    })

    it('保留中のVOTING_STARTEDメッセージをnullに設定できる', () => {
      useGameStore.getState().setPendingVotingStart(mockVotingStartedMessage)
      useGameStore.getState().setPendingVotingStart(null)

      expect(useGameStore.getState().pendingVotingStart).toBeNull()
    })
  })

  describe('proceedToVoting() アクション', () => {
    it('pendingVotingStartがある場合、フェーズをVOTINGに変更しvotablePlayersを設定する', () => {
      useGameStore.getState().setLastAnswerResult(mockAnswerResult)
      useGameStore.getState().setPendingVotingStart(mockVotingStartedMessage)

      useGameStore.getState().proceedToVoting()

      const state = useGameStore.getState()
      expect(state.phase).toBe('VOTING')
      expect(state.votablePlayers).toEqual(mockVotingStartedMessage.votablePlayers)
      expect(state.pendingVotingStart).toBeNull()
      expect(state.lastAnswerResult).toBeNull()
    })

    it('pendingVotingStartがnullの場合は何も変更しない', () => {
      useGameStore.getState().setPhase('QUESTIONING')

      useGameStore.getState().proceedToVoting()

      expect(useGameStore.getState().phase).toBe('QUESTIONING')
    })
  })

  describe('setResult() アクション', () => {
    it('ゲーム結果を設定できる', () => {
      useGameStore.getState().setResult(mockGameResult)

      const state = useGameStore.getState()
      expect(state.result).toEqual(mockGameResult)
      expect(state.result!.winnerTeam).toBe('CITIZEN')
      expect(state.result!.insiderCaught).toBe(true)
    })

    it('インサイダー勝利の結果を設定できる', () => {
      const insiderWinResult: GameResult = {
        reason: 'TIME_LIMIT',
        insiderId: 'player-2',
        insiderNickName: 'プレイヤー2',
        insiderCaught: false,
        winnerTeam: 'INSIDER',
        correctAnswer: '犬',
      }
      useGameStore.getState().setResult(insiderWinResult)

      expect(useGameStore.getState().result!.winnerTeam).toBe('INSIDER')
      expect(useGameStore.getState().result!.insiderCaught).toBe(false)
    })

    it('VOTING_TIMEOUT 理由の結果を設定できる', () => {
      const timeoutResult: GameResult = {
        reason: 'VOTING_TIMEOUT',
        insiderId: 'player-3',
        insiderNickName: 'プレイヤー3',
        insiderCaught: false,
        winnerTeam: 'INSIDER',
        correctAnswer: '猫',
      }
      useGameStore.getState().setResult(timeoutResult)

      expect(useGameStore.getState().result!.reason).toBe('VOTING_TIMEOUT')
    })
  })

  describe('reset() アクション', () => {
    it('全ての状態が初期化される', () => {
      // 状態を変更する
      useGameStore.getState().setPhase('QUESTIONING')
      useGameStore.getState().setRole('INSIDER')
      useGameStore.getState().setTopic('犬')
      useGameStore.getState().setTimeRemaining(120)
      useGameStore.getState().addQAMessage(mockQAMessage1)
      useGameStore.getState().setCorrectAnswer('犬')
      useGameStore.getState().setVotablePlayers([mockPlayer1, mockPlayer2])
      useGameStore.getState().setMyVote('player-2')
      useGameStore.getState().setVotes({ 'player-2': ['player-1'] })
      useGameStore.getState().setResult(mockGameResult)
      useGameStore.getState().setLastAnswerResult(mockAnswerResult)
      useGameStore.getState().setPendingVotingStart(mockVotingStartedMessage)

      // リセット
      useGameStore.getState().reset()

      const state = useGameStore.getState()
      expect(state.phase).toBe('WAITING')
      expect(state.role).toBeNull()
      expect(state.topic).toBeNull()
      expect(state.timeRemaining).toBe(0)
      expect(state.qaMessages).toEqual([])
      expect(state.correctAnswer).toBeNull()
      expect(state.votablePlayers).toEqual([])
      expect(state.myVote).toBeNull()
      expect(state.votes).toBeNull()
      expect(state.result).toBeNull()
      expect(state.lastAnswerResult).toBeNull()
      expect(state.pendingVotingStart).toBeNull()
    })
  })

  describe('状態遷移テスト', () => {
    it('ゲーム開始フロー: WAITING → ROLE_ASSIGNING → 役職設定', () => {
      // 初期状態
      expect(useGameStore.getState().phase).toBe('WAITING')

      // ゲーム開始
      useGameStore.getState().setPhase('ROLE_ASSIGNING')
      expect(useGameStore.getState().phase).toBe('ROLE_ASSIGNING')

      // 役職割り当て（市民の場合）
      useGameStore.getState().setRole('CITIZEN')
      expect(useGameStore.getState().role).toBe('CITIZEN')
      expect(useGameStore.getState().topic).toBeNull()
    })

    it('インサイダー割り当てフロー: ROLE_ASSIGNING + 役職 + お題', () => {
      useGameStore.getState().setPhase('ROLE_ASSIGNING')
      useGameStore.getState().setRole('INSIDER')
      useGameStore.getState().setTopic('犬')

      const state = useGameStore.getState()
      expect(state.role).toBe('INSIDER')
      expect(state.topic).toBe('犬')
    })

    it('質問フェーズフロー: QUESTIONING → Q&A蓄積 → 正解', () => {
      useGameStore.getState().setPhase('QUESTIONING')
      useGameStore.getState().setTimeRemaining(180)

      // 質問と回答
      useGameStore.getState().addQAMessage(mockQAMessage1)
      useGameStore.getState().addQAMessage(mockQAMessage2)
      expect(useGameStore.getState().qaMessages).toHaveLength(2)

      // 時間経過
      useGameStore.getState().setTimeRemaining(120)

      // 正解
      useGameStore.getState().setCorrectAnswer('犬')
      expect(useGameStore.getState().correctAnswer).toBe('犬')
    })

    it('投票フェーズフロー: VOTING → 投票対象設定 → 投票', () => {
      useGameStore.getState().setPhase('VOTING')
      useGameStore.getState().setTimeRemaining(60)
      useGameStore.getState().setVotablePlayers([mockPlayer1, mockPlayer2, mockPlayer3])

      expect(useGameStore.getState().votablePlayers).toHaveLength(3)

      // 投票
      useGameStore.getState().setMyVote('player-2')
      expect(useGameStore.getState().myVote).toBe('player-2')
    })

    it('結果表示フロー: RESULTS → 投票結果 → ゲーム結果', () => {
      useGameStore.getState().setPhase('RESULTS')
      useGameStore.getState().setVotes({
        'player-2': ['player-1', 'player-3'],
      })
      useGameStore.getState().setResult(mockGameResult)

      const state = useGameStore.getState()
      expect(state.phase).toBe('RESULTS')
      expect(state.votes!['player-2']).toHaveLength(2)
      expect(state.result!.winnerTeam).toBe('CITIZEN')
    })

    it('ゲーム再開フロー: RESULTS → reset → WAITING', () => {
      // 結果表示中
      useGameStore.getState().setPhase('RESULTS')
      useGameStore.getState().setResult(mockGameResult)

      // ゲーム再開
      useGameStore.getState().reset()

      const state = useGameStore.getState()
      expect(state.phase).toBe('WAITING')
      expect(state.result).toBeNull()
    })

    it('完全なゲームフロー', () => {
      // 1. 待機 → ゲーム開始
      expect(useGameStore.getState().phase).toBe('WAITING')
      useGameStore.getState().setPhase('ROLE_ASSIGNING')

      // 2. 役職割り当て
      useGameStore.getState().setRole('CITIZEN')
      useGameStore.getState().setPhase('QUESTIONING')

      // 3. 質問フェーズ
      useGameStore.getState().setTimeRemaining(180)
      useGameStore.getState().addQAMessage(mockQAMessage1)
      useGameStore.getState().setCorrectAnswer('犬')

      // 4. 投票フェーズ
      useGameStore.getState().setPhase('VOTING')
      useGameStore.getState().setTimeRemaining(60)
      useGameStore.getState().setVotablePlayers([mockPlayer1, mockPlayer2])
      useGameStore.getState().setMyVote('player-2')

      // 5. 結果表示
      useGameStore.getState().setPhase('RESULTS')
      useGameStore.getState().setVotes({ 'player-2': ['player-1'] })
      useGameStore.getState().setResult(mockGameResult)

      const finalState = useGameStore.getState()
      expect(finalState.phase).toBe('RESULTS')
      expect(finalState.role).toBe('CITIZEN')
      expect(finalState.correctAnswer).toBe('犬')
      expect(finalState.result!.winnerTeam).toBe('CITIZEN')
    })
  })
})
