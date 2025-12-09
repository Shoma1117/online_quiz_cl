/**
 * CreateRoomModalPresentation テスト
 *
 * ルーム作成モーダルのPresentationalコンポーネントテスト
 * TDD: Red Phase - テストを先に書く
 *
 * @see docs/specs/client-tdd/tasks.md - 4.4 CreateRoomModal
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {
  CreateRoomModalPresentation,
  type CreateRoomModalPresentationProps,
} from './presentational'

describe('CreateRoomModalPresentation', () => {
  const defaultProps: CreateRoomModalPresentationProps = {
    isOpen: true,
    isLoading: false,
    error: null,
    onSubmit: vi.fn(),
    onClose: vi.fn(),
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('モーダル表示/非表示', () => {
    it('isOpen=trueでモーダルが表示される', () => {
      render(<CreateRoomModalPresentation {...defaultProps} isOpen={true} />)

      expect(screen.getByRole('dialog')).toBeInTheDocument()
    })

    it('isOpen=falseでモーダルが非表示になる', () => {
      render(<CreateRoomModalPresentation {...defaultProps} isOpen={false} />)

      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
  })

  describe('フォーム要素', () => {
    it('ルーム名入力フィールドが表示される', () => {
      render(<CreateRoomModalPresentation {...defaultProps} />)

      expect(
        screen.getByRole('textbox', { name: /ルーム名/i })
      ).toBeInTheDocument()
    })

    it('カテゴリ選択フィールドが表示される', () => {
      render(<CreateRoomModalPresentation {...defaultProps} />)

      expect(
        screen.getByRole('combobox', { name: /カテゴリ/i })
      ).toBeInTheDocument()
    })

    it('送信ボタンが表示される', () => {
      render(<CreateRoomModalPresentation {...defaultProps} />)

      expect(
        screen.getByRole('button', { name: /作成|送信/i })
      ).toBeInTheDocument()
    })

    it('キャンセルボタンが表示される', () => {
      render(<CreateRoomModalPresentation {...defaultProps} />)

      expect(
        screen.getByRole('button', { name: /キャンセル|閉じる|戻る/i })
      ).toBeInTheDocument()
    })
  })

  describe('エラー表示', () => {
    it('error propsがある場合、エラーメッセージが表示される', () => {
      render(
        <CreateRoomModalPresentation
          {...defaultProps}
          error="ルーム名を入力してください"
        />
      )

      expect(
        screen.getByText('ルーム名を入力してください')
      ).toBeInTheDocument()
    })

    it('error propsがnullの場合、エラーメッセージが非表示', () => {
      render(<CreateRoomModalPresentation {...defaultProps} error={null} />)

      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })
  })

  describe('ローディング状態', () => {
    it('isLoading=trueで送信ボタンが無効化される', () => {
      render(
        <CreateRoomModalPresentation {...defaultProps} isLoading={true} />
      )

      expect(
        screen.getByRole('button', { name: /作成|送信|作成中/i })
      ).toBeDisabled()
    })
  })

  describe('コールバック', () => {
    it('フォーム送信時にonSubmitが呼ばれる', async () => {
      const onSubmit = vi.fn()
      render(
        <CreateRoomModalPresentation {...defaultProps} onSubmit={onSubmit} />
      )

      // ルーム名を入力
      const roomNameInput = screen.getByRole('textbox', { name: /ルーム名/i })
      await userEvent.type(roomNameInput, 'テストルーム')

      // 送信ボタンをクリック（カテゴリ未選択でも送信は可能）
      const submitButton = screen.getByRole('button', { name: /作成|送信/i })
      await userEvent.click(submitButton)

      expect(onSubmit).toHaveBeenCalledTimes(1)
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          roomName: 'テストルーム',
        })
      )
    })

    it('キャンセルボタンクリックでonCloseが呼ばれる', async () => {
      const onClose = vi.fn()
      render(
        <CreateRoomModalPresentation {...defaultProps} onClose={onClose} />
      )

      const cancelButton = screen.getByRole('button', {
        name: /キャンセル|閉じる|戻る/i,
      })
      await userEvent.click(cancelButton)

      expect(onClose).toHaveBeenCalledTimes(1)
    })
  })

  describe('カテゴリ選択', () => {
    it('カテゴリ選択のプレースホルダーが表示される', () => {
      render(<CreateRoomModalPresentation {...defaultProps} />)

      expect(screen.getByText(/カテゴリを選択/i)).toBeInTheDocument()
    })
  })

  describe('モーダルタイトル', () => {
    it('ルームを作成というタイトルが表示される', () => {
      render(<CreateRoomModalPresentation {...defaultProps} />)

      expect(screen.getByText('ルームを作成')).toBeInTheDocument()
    })
  })
})
