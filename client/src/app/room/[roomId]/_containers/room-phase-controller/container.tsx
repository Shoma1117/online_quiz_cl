'use client'

/**
 * RoomPhaseControllerContainer
 *
 * ルームページのメインContainerコンポーネント
 * - フェーズに応じたContainer切り替え（現在はWAITINGのみ）
 * - ChatPanelContainer統合（全フェーズ共通）
 * - 後のIssue（#20 GameStore）で他フェーズを統合
 *
 * @see docs/nextjs-basic-principle/part_2_container_presentational_pattern.md
 */

import { WaitingRoomContainer } from '../waiting-room'
import { ChatPanelContainer } from '@/components/shared/chat-panel'

/**
 * ルームフェーズ制御のContainer Component
 *
 * 現在はWAITINGフェーズのみ実装
 * Issue #20-#25で他フェーズを追加予定:
 * - ROLE_ASSIGNING: RoleRevealContainer
 * - QUESTIONING: QuestionPhaseContainer
 * - VOTING: VotingPhaseContainer
 * - RESULTS: ResultScreenContainer
 */
export function RoomPhaseControllerContainer() {
  // TODO: Issue #20 でGameStoreからphaseを取得
  // const phase = useGameStore((state) => state.phase)

  return (
    <div className="flex h-screen">
      {/* メインコンテンツ */}
      <main className="flex-1 overflow-auto">
        {/* 現在はWAITINGフェーズのみ */}
        <WaitingRoomContainer />
      </main>

      {/* サイドバー: チャットパネル */}
      <aside className="w-80 border-l bg-background">
        <ChatPanelContainer />
      </aside>
    </div>
  )
}
