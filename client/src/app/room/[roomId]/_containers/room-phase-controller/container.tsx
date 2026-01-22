'use client'

/**
 * RoomPhaseControllerContainer
 *
 * ルームページのメインContainerコンポーネント
 * - GameStoreのphaseに応じたContainer切り替え
 * - GAME_STARTED, ROLE_ASSIGNED, VOTING_STARTED, GAME_ENDED, GAME_RESTARTEDのハンドリング
 * - ChatPanelContainer統合（全フェーズ共通）
 *
 * @see docs/nextjs-basic-principle/part_2_container_presentational_pattern.md
 */

import { useEffect } from 'react'
import { WaitingRoomContainer } from '../waiting-room'
import { RoleRevealContainer } from '../role-reveal'
import { QuestionPhaseContainer } from '../question-phase'
import { VotingPhaseContainer } from '../voting-phase'
import { ResultScreenContainer } from '../result-screen'
import { ChatPanelContainer } from '@/components/shared/chat-panel'
import { useWebSocket } from '@/components/providers/websocket-provider'
import { useGameStore } from '@/stores/gameStore'
import { useRoomStore } from '@/stores/roomStore'
import { useChatStore } from '@/stores/chatStore'
import { useErrorStore } from '@/stores/errorStore'
import type {
  ServerMessage,
  PlayerJoinedMessage,
  PlayerLeftMessage,
  RoleAssignedMessage,
  VotingStartedMessage,
  GameEndedMessage,
} from '@/types/websocket'

/**
 * ルームフェーズ制御のContainer Component
 */
export function RoomPhaseControllerContainer() {
  const { subscribe, unsubscribe, connect } = useWebSocket()
  const {
    phase,
    setPhase,
    setRole,
    setTopic,
    setVotablePlayers,
    setVotes,
    setResult,
    setPendingVotingStart,
    reset,
  } = useGameStore()
  const { setPlayers, setIsPlayersLoaded, removePlayer } = useRoomStore()
  const { reset: resetChat } = useChatStore()
  const { reset: resetError } = useErrorStore()

  // WebSocket接続を確保
  useEffect(() => {
    connect()
  }, [connect])

  // PLAYER_JOINEDメッセージハンドラ
  useEffect(() => {
    const handlePlayerJoined = (message: ServerMessage) => {
      const playerJoined = message as PlayerJoinedMessage
      // playerListからPlayerオブジェクトを作成
      const players = playerJoined.playerList.map((nickName, index) => ({
        playerId: `player-${index}`,
        nickName,
        isHost: index === 0, // 最初のプレイヤーをホストとする
      }))
      setPlayers(players)
      setIsPlayersLoaded(true) // プレイヤー情報の読み込み完了
      // isHostはlobby/create-room-modalで設定済みなので、ここでは変更しない
    }

    subscribe('PLAYER_JOINED', handlePlayerJoined)
    return () => {
      unsubscribe('PLAYER_JOINED', handlePlayerJoined)
    }
  }, [subscribe, unsubscribe, setPlayers, setIsPlayersLoaded])

  // PLAYER_LEFTメッセージハンドラ
  useEffect(() => {
    const handlePlayerLeft = (message: ServerMessage) => {
      const playerLeft = message as PlayerLeftMessage
      // playerNameから該当プレイヤーを探してremove
      // getState()で最新のplayersを取得（依存配列に入れない）
      const currentPlayers = useRoomStore.getState().players
      const targetPlayer = currentPlayers.find(
        (p) => p.nickName === playerLeft.playerName
      )
      if (targetPlayer) {
        removePlayer(targetPlayer.playerId)
      }
    }

    subscribe('PLAYER_LEFT', handlePlayerLeft)
    return () => {
      unsubscribe('PLAYER_LEFT', handlePlayerLeft)
    }
  }, [subscribe, unsubscribe, removePlayer])

  // GAME_STARTEDメッセージハンドラ
  useEffect(() => {
    const handleGameStarted = () => {
      setPhase('ROLE_ASSIGNING')
    }

    subscribe('GAME_STARTED', handleGameStarted)
    return () => {
      unsubscribe('GAME_STARTED', handleGameStarted)
    }
  }, [subscribe, unsubscribe, setPhase])

  // ROLE_ASSIGNEDメッセージハンドラ
  useEffect(() => {
    const handleRoleAssigned = (message: ServerMessage) => {
      const roleAssigned = message as RoleAssignedMessage
      setRole(roleAssigned.role)
      if (roleAssigned.topic) {
        setTopic(roleAssigned.topic)
      }
    }

    subscribe('ROLE_ASSIGNED', handleRoleAssigned)
    return () => {
      unsubscribe('ROLE_ASSIGNED', handleRoleAssigned)
    }
  }, [subscribe, unsubscribe, setRole, setTopic])

  // VOTING_STARTEDメッセージハンドラ
  // フェーズ変更は保留し、ユーザーが「投票フェーズへ」ボタンを押すまで待つ
  useEffect(() => {
    const handleVotingStarted = (message: ServerMessage) => {
      const votingStarted = message as VotingStartedMessage
      setVotablePlayers(votingStarted.votablePlayers)
      // フェーズ変更を保留（proceedToVotingで実行）
      setPendingVotingStart(votingStarted)
    }

    subscribe('VOTING_STARTED', handleVotingStarted)
    return () => {
      unsubscribe('VOTING_STARTED', handleVotingStarted)
    }
  }, [subscribe, unsubscribe, setVotablePlayers, setPendingVotingStart])

  // GAME_ENDEDメッセージハンドラ
  useEffect(() => {
    const handleGameEnded = (message: ServerMessage) => {
      const gameEnded = message as GameEndedMessage
      setResult({
        reason: gameEnded.reason,
        insiderId: gameEnded.insiderId,
        insiderNickName: gameEnded.insiderNickName,
        insiderCaught: gameEnded.insiderCaught,
        winnerTeam: gameEnded.winnerTeam,
        correctAnswer: gameEnded.correctAnswer,
      })
      if (gameEnded.votes) {
        setVotes(gameEnded.votes)
      }
      setPhase('RESULTS')
    }

    subscribe('GAME_ENDED', handleGameEnded)
    return () => {
      unsubscribe('GAME_ENDED', handleGameEnded)
    }
  }, [subscribe, unsubscribe, setResult, setVotes, setPhase])

  // GAME_RESTARTEDメッセージハンドラ
  useEffect(() => {
    const handleGameRestarted = () => {
      reset() // gameStore.reset()
      resetChat() // chatStore.reset() - チャットメッセージをクリア
      resetError() // errorStore.reset() - トーストをクリア
      // roomStoreのisHostは維持する（再戦でも同じホスト）
    }

    subscribe('GAME_RESTARTED', handleGameRestarted)
    return () => {
      unsubscribe('GAME_RESTARTED', handleGameRestarted)
    }
  }, [subscribe, unsubscribe, reset, resetChat, resetError])

  // フェーズに応じたコンポーネントを表示
  const renderPhaseComponent = () => {
    switch (phase) {
      case 'WAITING':
        return <WaitingRoomContainer />
      case 'ROLE_ASSIGNING':
        return <RoleRevealContainer />
      case 'QUESTIONING':
        return <QuestionPhaseContainer />
      case 'VOTING':
        return <VotingPhaseContainer />
      case 'RESULTS':
        return <ResultScreenContainer />
      default:
        return <WaitingRoomContainer />
    }
  }

  return (
    <div className="flex h-screen">
      {/* メインコンテンツ */}
      <main className="flex-1 overflow-auto p-4 flex items-center justify-center">
        {renderPhaseComponent()}
      </main>

      {/* サイドバー: チャットパネル */}
      <aside className="w-80 border-l border-white/20 bg-bg-surface">
        <ChatPanelContainer />
      </aside>
    </div>
  )
}
