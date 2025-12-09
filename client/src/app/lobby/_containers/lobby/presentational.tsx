/**
 * LobbyPresentation
 *
 * ロビー画面のPresentationalコンポーネント
 * - 純粋なUIコンポーネント（propsのみに依存）
 * - Container Componentから呼び出される
 *
 * @see docs/nextjs-basic-principle/part_2_container_presentational_pattern.md
 */

import { Button } from '@/components/ui/button'
import type { Room } from '@/types/websocket'

export interface LobbyPresentationProps {
  rooms: Room[]
  isLoading: boolean
  isCreateModalOpen: boolean
  onRoomClick: (roomId: string) => void
  onCreateRoomClick: () => void
  onCloseCreateModal: () => void
}

/**
 * ルームカードコンポーネント
 */
function RoomCard({
  room,
  onClick,
}: {
  room: Room
  onClick: (roomId: string) => void
}) {
  return (
    <button
      type="button"
      onClick={() => onClick(room.roomId)}
      className="w-full p-4 border rounded-lg hover:bg-accent transition-colors text-left"
    >
      <div className="flex justify-between items-start">
        <div>
          <h3 className="font-semibold text-lg">{room.roomName}</h3>
          <p className="text-sm text-muted-foreground">
            ホスト: {room.hostName}
          </p>
          <p className="text-sm text-muted-foreground">
            カテゴリ: {room.category}
          </p>
        </div>
        <div className="text-sm text-muted-foreground">
          {room.currentCount ?? 0} / {room.playerCount}
        </div>
      </div>
    </button>
  )
}

/**
 * 空のルーム一覧表示
 */
function EmptyRoomList() {
  return (
    <div className="text-center py-12 text-muted-foreground">
      <p>ルームがありません</p>
      <p className="text-sm mt-2">新しいルームを作成してゲームを始めましょう</p>
    </div>
  )
}

/**
 * ローディング表示
 */
function LoadingState() {
  return (
    <div className="text-center py-12 text-muted-foreground">
      <p>読み込み中...</p>
    </div>
  )
}

/**
 * ルーム作成モーダル（プレースホルダー）
 * Issue #14 で詳細実装
 */
function CreateRoomModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean
  onClose: () => void
}) {
  if (!isOpen) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
    >
      <div className="bg-background p-6 rounded-lg shadow-lg max-w-md w-full mx-4">
        <h2 className="text-xl font-semibold mb-4">ルームを作成</h2>
        <p className="text-muted-foreground mb-4">
          ルーム作成機能は Issue #14 で実装予定
        </p>
        <Button onClick={onClose} variant="outline">
          閉じる
        </Button>
      </div>
    </div>
  )
}

/**
 * ロビー画面のPresentation Component
 */
export function LobbyPresentation({
  rooms,
  isLoading,
  isCreateModalOpen,
  onRoomClick,
  onCreateRoomClick,
  onCloseCreateModal,
}: LobbyPresentationProps) {
  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <header className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold">ロビー</h1>
        <Button onClick={onCreateRoomClick}>ルームを作成</Button>
      </header>

      <main>
        {isLoading ? (
          <LoadingState />
        ) : rooms.length === 0 ? (
          <EmptyRoomList />
        ) : (
          <div className="space-y-4">
            {rooms.map((room) => (
              <RoomCard key={room.roomId} room={room} onClick={onRoomClick} />
            ))}
          </div>
        )}
      </main>

      <CreateRoomModal isOpen={isCreateModalOpen} onClose={onCloseCreateModal} />
    </div>
  )
}
