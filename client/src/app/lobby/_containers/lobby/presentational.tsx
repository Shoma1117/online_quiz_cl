/**
 * LobbyPresentation
 *
 * ロビー画面のPresentationalコンポーネント
 * - 純粋なUIコンポーネント（propsのみに依存）
 * - Container Componentから呼び出される
 * - RoomListPresentationを使用してルーム一覧を表示
 *
 * @see docs/nextjs-basic-principle/part_2_container_presentational_pattern.md
 */

import { RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { RoomListPresentation } from '../room-list/presentational'
import type { Room } from '@/types/websocket'

export interface LobbyPresentationProps {
  rooms: Room[]
  isLoading: boolean
  isReloading: boolean
  onRoomClick: (roomId: string) => void
  onCreateRoomClick: () => void
  onReload: () => void
}

/**
 * ロビー画面のPresentation Component
 */
export function LobbyPresentation({
  rooms,
  isLoading,
  isReloading,
  onRoomClick,
  onCreateRoomClick,
  onReload,
}: LobbyPresentationProps) {
  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl animate-fade-in-up">
      <header className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-3">
          <h1 className="font-display text-2xl md:text-3xl font-bold uppercase tracking-wider text-neon-cyan">
            ロビー
          </h1>
          <Button
            variant="ghost"
            size="icon"
            onClick={onReload}
            disabled={isReloading}
            aria-label="リロード"
            className="text-text-secondary hover:text-neon-cyan"
          >
            <RefreshCw className={isReloading ? 'animate-spin' : ''} />
          </Button>
        </div>
        <Button variant="neon" onClick={onCreateRoomClick}>
          ルームを作成
        </Button>
      </header>

      <main>
        <RoomListPresentation
          rooms={rooms}
          isLoading={isLoading}
          onJoin={onRoomClick}
        />
      </main>
    </div>
  )
}
