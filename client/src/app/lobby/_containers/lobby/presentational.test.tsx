/**
 * LobbyPresentation テスト
 *
 * ロビー画面のPresentationalコンポーネントテスト
 * TDD: Red Phase - テストを先に書く
 *
 * @see docs/specs/client-tdd/tasks.md - 4.2 ロビー画面
 */
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LobbyPresentation, type LobbyPresentationProps } from './presentational'
import type { Room } from '@/types/websocket'

// テスト用Room データ
const mockRooms: Room[] = [
  {
    roomId: 'room-1',
    roomName: 'テストルーム1',
    category: '動物',
    hostName: 'ホスト1',
    playerCount: 4,
    currentCount: 2,
  },
  {
    roomId: 'room-2',
    roomName: 'テストルーム2',
    category: '食べ物',
    hostName: 'ホスト2',
    playerCount: 6,
    currentCount: 3,
  },
]

describe('LobbyPresentation', () => {
  const defaultProps: LobbyPresentationProps = {
    rooms: [],
    isLoading: false,
    isReloading: false,
    onRoomClick: vi.fn(),
    onCreateRoomClick: vi.fn(),
    onReload: vi.fn(),
  }

  describe('ルーム一覧表示', () => {
    it('ルームリストが表示される', () => {
      render(<LobbyPresentation {...defaultProps} rooms={mockRooms} />)

      expect(screen.getByText('テストルーム1')).toBeInTheDocument()
      expect(screen.getByText('テストルーム2')).toBeInTheDocument()
    })

    it('ルーム情報にホスト名が表示される', () => {
      render(<LobbyPresentation {...defaultProps} rooms={mockRooms} />)

      expect(screen.getByText(/ホスト1/)).toBeInTheDocument()
      expect(screen.getByText(/ホスト2/)).toBeInTheDocument()
    })

    it('ルーム情報にカテゴリが表示される', () => {
      render(<LobbyPresentation {...defaultProps} rooms={mockRooms} />)

      expect(screen.getByText(/動物/)).toBeInTheDocument()
      expect(screen.getByText(/食べ物/)).toBeInTheDocument()
    })

    it('ルーム情報に参加人数が表示される', () => {
      render(<LobbyPresentation {...defaultProps} rooms={mockRooms} />)

      // 2/4 または 3/6 のようなフォーマット
      expect(screen.getByText(/2.*\/.*4/)).toBeInTheDocument()
      expect(screen.getByText(/3.*\/.*6/)).toBeInTheDocument()
    })
  })

  describe('空のルーム一覧', () => {
    it('ルームが0件の場合、空メッセージが表示される', () => {
      render(<LobbyPresentation {...defaultProps} rooms={[]} />)

      expect(screen.getByText(/ルームがありません|部屋がありません/)).toBeInTheDocument()
    })
  })

  describe('ローディング状態', () => {
    it('ローディング中はローディング表示される', () => {
      render(<LobbyPresentation {...defaultProps} isLoading={true} />)

      expect(screen.getByText(/読み込み中|Loading/i)).toBeInTheDocument()
    })
  })

  describe('ルーム作成ボタン', () => {
    it('ルーム作成ボタンが表示される', () => {
      render(<LobbyPresentation {...defaultProps} />)

      expect(screen.getByRole('button', { name: /ルームを作成|新規作成|作成/i })).toBeInTheDocument()
    })

    it('ルーム作成ボタンクリックでonCreateRoomClickが呼ばれる', async () => {
      const onCreateRoomClick = vi.fn()
      render(<LobbyPresentation {...defaultProps} onCreateRoomClick={onCreateRoomClick} />)

      const createButton = screen.getByRole('button', { name: /ルームを作成|新規作成|作成/i })
      await userEvent.click(createButton)

      expect(onCreateRoomClick).toHaveBeenCalledTimes(1)
    })
  })

  describe('ルームクリック', () => {
    it('ルームをクリックするとonRoomClickが呼ばれる', async () => {
      const onRoomClick = vi.fn()
      render(<LobbyPresentation {...defaultProps} rooms={mockRooms} onRoomClick={onRoomClick} />)

      const roomItem = screen.getByText('テストルーム1')
      await userEvent.click(roomItem)

      expect(onRoomClick).toHaveBeenCalledWith('room-1')
    })
  })

  describe('ページヘッダー', () => {
    it('ロビーのタイトルが表示される', () => {
      render(<LobbyPresentation {...defaultProps} />)

      expect(screen.getByRole('heading', { name: /ロビー|ルーム一覧/i })).toBeInTheDocument()
    })
  })

  describe('リロードボタン', () => {
    it('リロードボタンが表示される', () => {
      render(<LobbyPresentation {...defaultProps} />)

      expect(screen.getByRole('button', { name: /リロード|更新|再読み込み/i })).toBeInTheDocument()
    })

    it('リロードボタンクリックでonReloadが呼ばれる', async () => {
      const onReload = vi.fn()
      render(<LobbyPresentation {...defaultProps} onReload={onReload} />)

      const reloadButton = screen.getByRole('button', { name: /リロード|更新|再読み込み/i })
      await userEvent.click(reloadButton)

      expect(onReload).toHaveBeenCalledTimes(1)
    })

    it('isReloading時はボタンがdisabledになる', () => {
      render(<LobbyPresentation {...defaultProps} isReloading={true} />)

      const reloadButton = screen.getByRole('button', { name: /リロード|更新|再読み込み/i })
      expect(reloadButton).toBeDisabled()
    })

    it('isReloading時はアイコンにanimate-spinクラスが付く', () => {
      render(<LobbyPresentation {...defaultProps} isReloading={true} />)

      // RefreshCwアイコンにanimate-spinクラスが付与されていることを確認
      const reloadButton = screen.getByRole('button', { name: /リロード|更新|再読み込み/i })
      const icon = reloadButton.querySelector('svg')
      expect(icon).toHaveClass('animate-spin')
    })
  })
})
