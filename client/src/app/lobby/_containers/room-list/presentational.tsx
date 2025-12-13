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
 * プレイヤー数バーコンポーネント
 */
function PlayerCountBar({
  current,
  max,
}: {
  current: number
  max: number
}) {
  const percentage = Math.min((current / max) * 100, 100)

  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-bg-deep rounded-full overflow-hidden">
        <div
          className="h-full bg-neon-cyan rounded-full transition-all duration-300"
          style={{ width: `${percentage}%` }}
        />
      </div>
      <span className="text-xs text-text-secondary whitespace-nowrap">
        {current} / {max}
      </span>
    </div>
  )
}

/**
 * ルームカードコンポーネント
 */
function RoomCard({
  room,
  onClick,
  index,
}: {
  room: Room
  onClick: (roomId: string) => void
  index: number
}) {
  const isFull = isRoomFull(room)
  const currentCount = room.currentCount ?? 0

  // Stagger class based on index (1-5)
  const staggerClass = `stagger-${Math.min(index + 1, 5)}`

  return (
    <button
      type="button"
      onClick={() => onClick(room.roomId)}
      className={`w-full p-4 rounded-lg text-left transition-all duration-200 opacity-0 animate-fade-in-up ${staggerClass}
        bg-bg-surface/80 backdrop-blur-md border border-white/10
        hover:border-neon-cyan/30 hover:shadow-[0_0_15px_var(--glow-cyan)]
        ${isFull ? 'opacity-50 pointer-events-none' : ''}
      `}
      disabled={isFull}
    >
      <div className="flex flex-col gap-3">
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h3 className="font-display font-semibold text-lg text-text-primary">
                {room.roomName}
              </h3>
              {isFull && (
                <span className="text-xs bg-neon-magenta/20 text-neon-magenta px-2 py-0.5 rounded font-medium">
                  満員
                </span>
              )}
            </div>
            <p className="text-sm text-text-secondary mt-1">
              ホスト: {room.hostName}
            </p>
            <p className="text-sm text-text-muted">
              カテゴリ: {room.category}
            </p>
          </div>
        </div>
        <PlayerCountBar current={currentCount} max={room.playerCount} />
      </div>
    </button>
  )
}

/**
 * 空のルーム一覧表示
 */
function EmptyRoomList() {
  return (
    <div className="text-center py-12 animate-fade-in-up">
      <p className="text-text-secondary">ルームがありません</p>
      <p className="text-sm mt-2 text-text-muted">
        新しいルームを作成してゲームを始めましょう
      </p>
    </div>
  )
}

/**
 * ローディング表示
 */
function LoadingState() {
  return (
    <div className="text-center py-12 text-text-secondary">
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
      {rooms.map((room, index) => (
        <RoomCard key={room.roomId} room={room} onClick={onJoin} index={index} />
      ))}
    </div>
  )
}
