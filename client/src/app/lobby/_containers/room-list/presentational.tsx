/**
 * RoomListPresentation
 *
 * ルーム一覧のPresentationalコンポーネント
 * - 純粋なUIコンポーネント（propsのみに依存）
 * - Container Componentから呼び出される
 *
 * @see docs/nextjs-basic-principle/part_2_container_presentational_pattern.md
 */

import type { Room } from '@/types/websocket'

export interface RoomListPresentationProps {
  rooms: Room[]
  isLoading: boolean
  onJoin: (roomId: string) => void
}

/**
 * ルームが満員かどうかを判定
 */
function isRoomFull(room: Room): boolean {
  return (room.currentCount ?? 0) >= room.playerCount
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
  const isFull = isRoomFull(room)

  return (
    <button
      type="button"
      onClick={() => onClick(room.roomId)}
      className={`w-full p-4 border rounded-lg hover:bg-accent transition-colors text-left ${
        isFull ? 'opacity-50 pointer-events-none' : ''
      }`}
      disabled={isFull}
    >
      <div className="flex justify-between items-start">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-lg">{room.roomName}</h3>
            {isFull && (
              <span className="text-xs bg-destructive/10 text-destructive px-2 py-0.5 rounded">
                満員
              </span>
            )}
          </div>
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
 * ルーム一覧のPresentation Component
 */
export function RoomListPresentation({
  rooms,
  isLoading,
  onJoin,
}: RoomListPresentationProps) {
  if (isLoading) {
    return <LoadingState />
  }

  if (rooms.length === 0) {
    return <EmptyRoomList />
  }

  return (
    <div className="space-y-4">
      {rooms.map((room) => (
        <RoomCard key={room.roomId} room={room} onClick={onJoin} />
      ))}
    </div>
  )
}
