/**
 * VotingPhaseContainer
 *
 * 投票フェーズのContainerコンポーネント
 * - "use client" ディレクティブによりClient Componentとして動作
 * - useGameStoreでvotablePlayers, myVoteを取得
 * - useUserStoreで自分自身を投票対象から除外
 * - useWebSocketでVOTE_INSIDERメッセージ送信
 * - VOTE_ACCEPTED受信時: GameStore.setMyVote
 *
 * @see docs/nextjs-basic-principle/part_2_container_presentational_pattern.md
 * @see docs/specs/client-tdd/tasks.md - 9.1 VotingPhaseコンポーネント
 */
'use client'

import { useCallback, useEffect, useMemo } from 'react'
import { VotingPhasePresentation } from './presentational'
import { useWebSocket } from '@/components/providers/websocket-provider'
import { useGameStore } from '@/stores/gameStore'
import { useUserStore } from '@/stores/userStore'
import type { ServerMessage, VoteAcceptedMessage } from '@/types/websocket'

/**
 * 投票フェーズのContainer Component
 */
export function VotingPhaseContainer() {
  const { connect, send, subscribe, unsubscribe } = useWebSocket()
  const { votablePlayers, myVote, setMyVote } = useGameStore()
  const { nickName } = useUserStore()

  // WebSocket接続を確保
  useEffect(() => {
    connect()
  }, [connect])

  // VOTE_ACCEPTEDメッセージハンドラ
  useEffect(() => {
    const handleVoteAccepted = (message: ServerMessage) => {
      const voteAccepted = message as VoteAcceptedMessage
      setMyVote(voteAccepted.targetPlayerId)
    }

    subscribe('VOTE_ACCEPTED', handleVoteAccepted)
    return () => {
      unsubscribe('VOTE_ACCEPTED', handleVoteAccepted)
    }
  }, [subscribe, unsubscribe, setMyVote])

  // 自分を除外したプレイヤーリスト
  const filteredVotablePlayers = useMemo(() => {
    return votablePlayers.filter((player) => player.nickName !== nickName)
  }, [votablePlayers, nickName])

  // 投票済みかどうか
  const hasVoted = myVote !== null

  // 投票送信
  const handleVote = useCallback(
    (targetPlayerId: string) => {
      if (hasVoted) return
      send({
        type: 'VOTE_INSIDER',
        targetPlayerId,
      })
    },
    [send, hasVoted]
  )

  return (
    <VotingPhasePresentation
      votablePlayers={filteredVotablePlayers}
      hasVoted={hasVoted}
      onVote={handleVote}
    />
  )
}
