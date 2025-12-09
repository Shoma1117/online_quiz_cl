'use client'

/**
 * RoleRevealContainer
 *
 * 役職表示のContainerコンポーネント
 * - "use client" ディレクティブによりClient Componentとして動作
 * - useGameStoreでrole, topicを取得
 * - 確認ボタンでphaseをQUESTIONINGに変更
 *
 * @see docs/nextjs-basic-principle/part_2_container_presentational_pattern.md
 */

import { useCallback, useEffect } from 'react'
import { RoleRevealPresentation } from './presentational'
import { useWebSocket } from '@/components/providers/websocket-provider'
import { useGameStore } from '@/stores/gameStore'

/**
 * 役職表示のContainer Component
 */
export function RoleRevealContainer() {
  const { connect } = useWebSocket()
  const { role, topic, setPhase } = useGameStore()

  // WebSocket接続を確保
  useEffect(() => {
    connect()
  }, [connect])

  // 確認ボタンクリック時の処理
  const handleConfirm = useCallback(() => {
    // 役職確認後、質問フェーズへ移行
    setPhase('QUESTIONING')
  }, [setPhase])

  // roleがnullの場合は表示しない（ローディング中など）
  if (!role || role === 'NONE') {
    return null
  }

  return (
    <RoleRevealPresentation
      role={role}
      topic={topic ?? undefined}
      onConfirm={handleConfirm}
    />
  )
}
