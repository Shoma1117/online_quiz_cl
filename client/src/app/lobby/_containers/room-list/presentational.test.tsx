/**
 * RoomListPresentation テスト
 *
 * ルーム一覧Presentationalコンポーネントのテスト
 * TDD: Red Phase - テストを先に書く
 *
 * @see docs/specs/client-tdd/tasks.md - 4.3 RoomListコンポーネント
 */
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RoomListPresentation } from './presentational'
import type { Room } from '@/types/websocket'

// テスト用ルームデータ
const mockRooms: Room[] = [
  {
    roomId: 'room-1',
    roomName: 'テストルーム1',
    category: '一般',
    hostName: 'ホスト1',
    playerCount: 4,
    currentCount: 2,
  },
  {
    roomId: 'room-2',
    roomName: 'テストルーム2',
    category: '映画',
    hostName: 'ホスト2',
    playerCount: 6,
    currentCount: 6,
  },
  {
    roomId: 'room-3',
    roomName: 'テストルーム3',
    category: '音楽',
    hostName: 'ホスト3',
    playerCount: 5,
    currentCount: 0,
  },
]

describe('RoomListPresentation', () => {
  describe('ルーム一覧表示', () => {
    it('複数のルームが表示される', () => {
      const onJoin = vi.fn()
      render(
        <RoomListPresentation
          rooms={mockRooms}
          isLoading={false}
          onJoin={onJoin}
        />
      )

      expect(screen.getByText('テストルーム1')).toBeInTheDocument()
      expect(screen.getByText('テストルーム2')).toBeInTheDocument()
      expect(screen.getByText('テストルーム3')).toBeInTheDocument()
    })

    it('ルームカードにホスト名が表示される', () => {
      const onJoin = vi.fn()
      render(
        <RoomListPresentation
          rooms={mockRooms}
          isLoading={false}
          onJoin={onJoin}
        />
      )

      expect(screen.getByText(/ホスト1/)).toBeInTheDocument()
      expect(screen.getByText(/ホスト2/)).toBeInTheDocument()
      expect(screen.getByText(/ホスト3/)).toBeInTheDocument()
    })

    it('ルームカードにカテゴリが表示される', () => {
      const onJoin = vi.fn()
      render(
        <RoomListPresentation
          rooms={mockRooms}
          isLoading={false}
          onJoin={onJoin}
        />
      )

      expect(screen.getByText(/一般/)).toBeInTheDocument()
      expect(screen.getByText(/映画/)).toBeInTheDocument()
      expect(screen.getByText(/音楽/)).toBeInTheDocument()
    })

    it('ルームカードに参加人数が表示される', () => {
      const onJoin = vi.fn()
      render(
        <RoomListPresentation
          rooms={mockRooms}
          isLoading={false}
          onJoin={onJoin}
        />
      )

      expect(screen.getByText('2 / 4')).toBeInTheDocument()
      expect(screen.getByText('6 / 6')).toBeInTheDocument()
      expect(screen.getByText('0 / 5')).toBeInTheDocument()
    })
  })

  describe('空リスト表示', () => {
    it('ルームがない場合は空メッセージが表示される', () => {
      const onJoin = vi.fn()
      render(
        <RoomListPresentation rooms={[]} isLoading={false} onJoin={onJoin} />
      )

      expect(screen.getByText(/ルームがありません/)).toBeInTheDocument()
    })

    it('空メッセージにルーム作成の案内が表示される', () => {
      const onJoin = vi.fn()
      render(
        <RoomListPresentation rooms={[]} isLoading={false} onJoin={onJoin} />
      )

      expect(
        screen.getByText(/新しいルームを作成してゲームを始めましょう/)
      ).toBeInTheDocument()
    })
  })

  describe('ローディング表示', () => {
    it('ローディング中はローディング表示が出る', () => {
      const onJoin = vi.fn()
      render(
        <RoomListPresentation rooms={[]} isLoading={true} onJoin={onJoin} />
      )

      expect(screen.getByText(/読み込み中/)).toBeInTheDocument()
    })

    it('ローディング中はルーム一覧が表示されない', () => {
      const onJoin = vi.fn()
      render(
        <RoomListPresentation
          rooms={mockRooms}
          isLoading={true}
          onJoin={onJoin}
        />
      )

      expect(screen.queryByText('テストルーム1')).not.toBeInTheDocument()
    })
  })

  describe('満員ルームスタイル', () => {
    it('満員ルームはクリック不可スタイルが適用される', () => {
      const onJoin = vi.fn()
      render(
        <RoomListPresentation
          rooms={mockRooms}
          isLoading={false}
          onJoin={onJoin}
        />
      )

      // room-2 は満員 (6/6)
      const fullRoomCard = screen.getByText('テストルーム2').closest('button')
      expect(fullRoomCard).toHaveClass('opacity-50')
      expect(fullRoomCard).toHaveClass('pointer-events-none')
    })

    it('空きがあるルームは通常スタイル', () => {
      const onJoin = vi.fn()
      render(
        <RoomListPresentation
          rooms={mockRooms}
          isLoading={false}
          onJoin={onJoin}
        />
      )

      // room-1 は空きあり (2/4)
      const availableRoomCard = screen
        .getByText('テストルーム1')
        .closest('button')
      expect(availableRoomCard).not.toHaveClass('opacity-50')
      expect(availableRoomCard).not.toHaveClass('pointer-events-none')
    })

    it('満員ルームには満員バッジが表示される', () => {
      const onJoin = vi.fn()
      render(
        <RoomListPresentation
          rooms={mockRooms}
          isLoading={false}
          onJoin={onJoin}
        />
      )

      // room-2 は満員なのでバッジが表示される
      const fullRoomCard = screen.getByText('テストルーム2').closest('button')
      expect(fullRoomCard).toHaveTextContent(/満員/)
    })
  })

  describe('onJoinコールバック', () => {
    it('ルームクリックでonJoinが呼ばれる', async () => {
      const user = userEvent.setup()
      const onJoin = vi.fn()
      render(
        <RoomListPresentation
          rooms={mockRooms}
          isLoading={false}
          onJoin={onJoin}
        />
      )

      const roomCard = screen.getByText('テストルーム1').closest('button')!
      await user.click(roomCard)

      expect(onJoin).toHaveBeenCalledWith('room-1')
    })

    it('onJoinにはroomIdが渡される', async () => {
      const user = userEvent.setup()
      const onJoin = vi.fn()
      render(
        <RoomListPresentation
          rooms={mockRooms}
          isLoading={false}
          onJoin={onJoin}
        />
      )

      const roomCard = screen.getByText('テストルーム3').closest('button')!
      await user.click(roomCard)

      expect(onJoin).toHaveBeenCalledWith('room-3')
    })
  })
})
