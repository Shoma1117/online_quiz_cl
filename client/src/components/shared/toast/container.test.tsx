/**
 * Toast Container テスト
 *
 * errorStoreと連携するToast Containerのテスト
 */
import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useErrorStore } from '@/stores/errorStore'
import { ToastProvider } from './container'

describe('ToastProvider', () => {
  beforeEach(() => {
    // 各テスト前にストアをリセット
    act(() => {
      useErrorStore.getState().clearToasts()
    })
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  describe('トースト表示', () => {
    it('errorStoreにトーストがあれば表示される', () => {
      act(() => {
        useErrorStore.getState().showError('テストエラー')
      })

      render(<ToastProvider />)

      expect(screen.getByText('テストエラー')).toBeInTheDocument()
    })

    it('トーストがなければ何も表示されない', () => {
      render(<ToastProvider />)

      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })

    it('複数のトーストを表示できる', () => {
      act(() => {
        useErrorStore.getState().showError('エラー1')
        useErrorStore.getState().showWarning('警告1')
        useErrorStore.getState().showSuccess('成功1')
      })

      render(<ToastProvider />)

      expect(screen.getByText('エラー1')).toBeInTheDocument()
      expect(screen.getByText('警告1')).toBeInTheDocument()
      expect(screen.getByText('成功1')).toBeInTheDocument()
    })
  })

  describe('トースト削除', () => {
    it('閉じるボタンでトーストを削除できる', async () => {
      vi.useRealTimers() // userEventのために実際のタイマーを使用
      const user = userEvent.setup()

      act(() => {
        useErrorStore.getState().showError('削除テスト')
      })

      render(<ToastProvider />)

      expect(screen.getByText('削除テスト')).toBeInTheDocument()

      await user.click(screen.getByRole('button', { name: '閉じる' }))

      expect(screen.queryByText('削除テスト')).not.toBeInTheDocument()
    })
  })

  describe('自動削除', () => {
    it('duration後に自動的にトーストが削除される', async () => {
      act(() => {
        useErrorStore.getState().addToast({
          type: 'info',
          message: '自動削除テスト',
          duration: 3000,
        })
      })

      render(<ToastProvider />)

      expect(screen.getByText('自動削除テスト')).toBeInTheDocument()

      // 3秒経過 - actでラップしてタイマーを進める
      await act(async () => {
        vi.advanceTimersByTime(3000)
      })

      expect(screen.queryByText('自動削除テスト')).not.toBeInTheDocument()
    })

    it('duration=0のトーストは自動削除されない', () => {
      act(() => {
        useErrorStore.getState().addToast({
          type: 'error',
          message: '永続トースト',
          duration: 0,
        })
      })

      render(<ToastProvider />)

      // 10秒経過しても残る
      act(() => {
        vi.advanceTimersByTime(10000)
      })

      expect(screen.getByText('永続トースト')).toBeInTheDocument()
    })
  })
})
