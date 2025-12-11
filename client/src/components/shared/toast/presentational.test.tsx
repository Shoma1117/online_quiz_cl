/**
 * Toast Presentational テスト
 *
 * トースト表示UIコンポーネントのテスト
 */
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { Toast } from '@/stores/errorStore'
import { ToastItem, ToastContainer } from './presentational'

describe('ToastItem', () => {
  const defaultToast: Toast = {
    id: 'test-id',
    type: 'error',
    message: 'テストエラーメッセージ',
    duration: 5000,
  }

  describe('表示', () => {
    it('メッセージが表示される', () => {
      render(<ToastItem toast={defaultToast} onClose={() => {}} />)

      expect(screen.getByText('テストエラーメッセージ')).toBeInTheDocument()
    })

    it('エラータイプのスタイルが適用される', () => {
      render(<ToastItem toast={defaultToast} onClose={() => {}} />)

      const toast = screen.getByRole('alert')
      expect(toast).toHaveAttribute('data-type', 'error')
    })

    it('警告タイプのスタイルが適用される', () => {
      const warningToast: Toast = { ...defaultToast, type: 'warning' }
      render(<ToastItem toast={warningToast} onClose={() => {}} />)

      const toast = screen.getByRole('alert')
      expect(toast).toHaveAttribute('data-type', 'warning')
    })

    it('成功タイプのスタイルが適用される', () => {
      const successToast: Toast = { ...defaultToast, type: 'success' }
      render(<ToastItem toast={successToast} onClose={() => {}} />)

      const toast = screen.getByRole('alert')
      expect(toast).toHaveAttribute('data-type', 'success')
    })

    it('情報タイプのスタイルが適用される', () => {
      const infoToast: Toast = { ...defaultToast, type: 'info' }
      render(<ToastItem toast={infoToast} onClose={() => {}} />)

      const toast = screen.getByRole('alert')
      expect(toast).toHaveAttribute('data-type', 'info')
    })
  })

  describe('閉じるボタン', () => {
    it('閉じるボタンが表示される', () => {
      render(<ToastItem toast={defaultToast} onClose={() => {}} />)

      expect(screen.getByRole('button', { name: '閉じる' })).toBeInTheDocument()
    })

    it('閉じるボタンをクリックするとonCloseが呼ばれる', async () => {
      const user = userEvent.setup()
      const onClose = vi.fn()

      render(<ToastItem toast={defaultToast} onClose={onClose} />)

      await user.click(screen.getByRole('button', { name: '閉じる' }))

      expect(onClose).toHaveBeenCalledWith('test-id')
    })
  })
})

describe('ToastContainer', () => {
  const toasts: Toast[] = [
    { id: '1', type: 'error', message: 'エラー1', duration: 5000 },
    { id: '2', type: 'warning', message: '警告1', duration: 5000 },
    { id: '3', type: 'success', message: '成功1', duration: 5000 },
  ]

  describe('表示', () => {
    it('複数のトーストを表示できる', () => {
      render(<ToastContainer toasts={toasts} onClose={() => {}} />)

      expect(screen.getByText('エラー1')).toBeInTheDocument()
      expect(screen.getByText('警告1')).toBeInTheDocument()
      expect(screen.getByText('成功1')).toBeInTheDocument()
    })

    it('トーストが空の場合は何も表示しない', () => {
      const { container } = render(
        <ToastContainer toasts={[]} onClose={() => {}} />
      )

      // コンテナは存在するが中身は空
      expect(container.querySelector('[data-testid="toast-container"]')).toBeInTheDocument()
      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })
  })

  describe('インタラクション', () => {
    it('各トーストの閉じるボタンで適切なIDがonCloseに渡される', async () => {
      const user = userEvent.setup()
      const onClose = vi.fn()

      render(<ToastContainer toasts={toasts} onClose={onClose} />)

      const closeButtons = screen.getAllByRole('button', { name: '閉じる' })

      await user.click(closeButtons[1]) // 2番目のトーストを閉じる

      expect(onClose).toHaveBeenCalledWith('2')
    })
  })
})
