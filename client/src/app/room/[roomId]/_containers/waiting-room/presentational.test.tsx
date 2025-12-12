/**
 * WaitingRoomPresentation テスト
 *
 * 待機室のPresentationalコンポーネントテスト
 * TDD: Red Phase - テストを先に書く
 *
 * @see docs/specs/client-tdd/tasks.md - 6.1 WaitingRoom
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {
  WaitingRoomPresentation,
  type WaitingRoomPresentationProps,
} from './presentational'
import type { Player } from '@/types/websocket'

describe('WaitingRoomPresentation', () => {
  const mockPlayers: Player[] = [
    { playerId: 'p1', nickName: 'ホスト太郎', isHost: true },
    { playerId: 'p2', nickName: 'プレイヤー1', isHost: false },
    { playerId: 'p3', nickName: 'プレイヤー2', isHost: false },
  ]

  const defaultProps: WaitingRoomPresentationProps = {
    players: mockPlayers,
    isHost: true,
    canStart: true,
    isLoading: false,
    onStartGame: vi.fn(),
    onLeave: vi.fn(),
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('プレイヤー一覧表示', () => {
    it('プレイヤー一覧が表示される', () => {
      render(<WaitingRoomPresentation {...defaultProps} />)

      expect(screen.getByText('ホスト太郎')).toBeInTheDocument()
      expect(screen.getByText('プレイヤー1')).toBeInTheDocument()
      expect(screen.getByText('プレイヤー2')).toBeInTheDocument()
    })

    it('プレイヤー数が表示される', () => {
      render(<WaitingRoomPresentation {...defaultProps} />)

      // "3人" または "3/8人" のような表示
      expect(screen.getByText(/3.*人/)).toBeInTheDocument()
    })
  })

  describe('ホストマーク表示', () => {
    it('ホストプレイヤーにホストマークが表示される', () => {
      render(<WaitingRoomPresentation {...defaultProps} />)

      // ホスト太郎の行を取得
      const hostItem = screen.getByText('ホスト太郎').closest('li') || screen.getByText('ホスト太郎').parentElement
      expect(hostItem).toBeInTheDocument()

      // ホストマーク（王冠アイコンまたは「ホスト」テキスト）が含まれる
      // 完全一致で「ホスト」バッジを探す
      expect(within(hostItem!).getByText(/^ホスト$|^👑$/)).toBeInTheDocument()
    })

    it('非ホストプレイヤーにはホストマークが表示されない', () => {
      render(<WaitingRoomPresentation {...defaultProps} />)

      const player1Item = screen.getByText('プレイヤー1').closest('li') || screen.getByText('プレイヤー1').parentElement
      expect(player1Item).toBeInTheDocument()

      // ホストマークが含まれない（完全一致で検索）
      expect(within(player1Item!).queryByText(/^ホスト$|^👑$/)).not.toBeInTheDocument()
    })
  })

  describe('ゲーム開始ボタン', () => {
    it('isHost=trueでゲーム開始ボタンが表示される', () => {
      render(<WaitingRoomPresentation {...defaultProps} isHost={true} />)

      expect(
        screen.getByRole('button', { name: /ゲーム開始|スタート|開始/i })
      ).toBeInTheDocument()
    })

    it('isHost=falseでゲーム開始ボタンが非表示になる', () => {
      render(<WaitingRoomPresentation {...defaultProps} isHost={false} />)

      expect(
        screen.queryByRole('button', { name: /ゲーム開始|スタート|開始/i })
      ).not.toBeInTheDocument()
    })

    it('canStart=trueでゲーム開始ボタンが有効になる', () => {
      render(
        <WaitingRoomPresentation {...defaultProps} isHost={true} canStart={true} />
      )

      expect(
        screen.getByRole('button', { name: /ゲーム開始|スタート|開始/i })
      ).toBeEnabled()
    })

    it('canStart=falseでゲーム開始ボタンが非活性になる', () => {
      render(
        <WaitingRoomPresentation {...defaultProps} isHost={true} canStart={false} />
      )

      expect(
        screen.getByRole('button', { name: /ゲーム開始|スタート|開始/i })
      ).toBeDisabled()
    })
  })

  describe('退出ボタン', () => {
    it('退出ボタンが表示される', () => {
      render(<WaitingRoomPresentation {...defaultProps} />)

      expect(
        screen.getByRole('button', { name: /退出|退室|戻る|ロビー/i })
      ).toBeInTheDocument()
    })
  })

  describe('コールバック', () => {
    it('ゲーム開始ボタンクリックでonStartGameが呼ばれる', async () => {
      const onStartGame = vi.fn()
      render(
        <WaitingRoomPresentation
          {...defaultProps}
          isHost={true}
          canStart={true}
          onStartGame={onStartGame}
        />
      )

      const startButton = screen.getByRole('button', {
        name: /ゲーム開始|スタート|開始/i,
      })
      await userEvent.click(startButton)

      expect(onStartGame).toHaveBeenCalledTimes(1)
    })

    it('退出ボタンクリックでonLeaveが呼ばれる', async () => {
      const onLeave = vi.fn()
      render(
        <WaitingRoomPresentation {...defaultProps} onLeave={onLeave} />
      )

      const leaveButton = screen.getByRole('button', {
        name: /退出|退室|戻る|ロビー/i,
      })
      await userEvent.click(leaveButton)

      expect(onLeave).toHaveBeenCalledTimes(1)
    })
  })

  describe('待機メッセージ', () => {
    it('非ホストの場合、待機中メッセージが表示される', () => {
      render(<WaitingRoomPresentation {...defaultProps} isHost={false} />)

      expect(
        screen.getByText(/ホストがゲームを開始するまでお待ちください|待機中/)
      ).toBeInTheDocument()
    })
  })

  describe('プレイヤー不足警告', () => {
    it('canStart=falseの場合、プレイヤー不足警告が表示される', () => {
      const twoPlayers: Player[] = [
        { playerId: 'p1', nickName: 'ホスト太郎', isHost: true },
        { playerId: 'p2', nickName: 'プレイヤー1', isHost: false },
      ]

      render(
        <WaitingRoomPresentation
          {...defaultProps}
          players={twoPlayers}
          isHost={true}
          canStart={false}
        />
      )

      expect(
        screen.getByText(/3人以上|プレイヤーが不足/)
      ).toBeInTheDocument()
    })
  })

  describe('ローディング表示', () => {
    it('isLoading=trueの場合、ローディング表示がされる', () => {
      render(<WaitingRoomPresentation {...defaultProps} isLoading={true} />)

      expect(screen.getByText(/読み込み中/)).toBeInTheDocument()
    })

    it('isLoading=trueの場合、プレイヤー一覧は表示されない', () => {
      render(<WaitingRoomPresentation {...defaultProps} isLoading={true} />)

      expect(screen.queryByText('ホスト太郎')).not.toBeInTheDocument()
    })

    it('isLoading=falseの場合、待機室が表示される', () => {
      render(<WaitingRoomPresentation {...defaultProps} isLoading={false} />)

      expect(screen.getByText('待機室')).toBeInTheDocument()
      expect(screen.queryByText(/読み込み中/)).not.toBeInTheDocument()
    })
  })
})
