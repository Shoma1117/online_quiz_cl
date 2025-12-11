/**
 * errorStore テスト
 *
 * トースト通知を管理するZustand storeのテスト
 */
import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest'
import { act } from '@testing-library/react'
import { useErrorStore } from './errorStore'

describe('errorStore', () => {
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

  describe('初期状態', () => {
    it('toastsが空の配列で初期化される', () => {
      const { toasts } = useErrorStore.getState()
      expect(toasts).toEqual([])
    })
  })

  describe('addToast', () => {
    it('トーストを追加できる', () => {
      const { addToast } = useErrorStore.getState()

      act(() => {
        addToast({
          type: 'error',
          message: 'テストエラー',
          duration: 5000,
        })
      })

      const { toasts } = useErrorStore.getState()
      expect(toasts).toHaveLength(1)
      expect(toasts[0]).toMatchObject({
        type: 'error',
        message: 'テストエラー',
        duration: 5000,
      })
      expect(toasts[0].id).toBeDefined()
    })

    it('追加したトーストのIDを返す', () => {
      const { addToast } = useErrorStore.getState()

      let toastId: string = ''
      act(() => {
        toastId = addToast({
          type: 'info',
          message: 'テスト',
          duration: 3000,
        })
      })

      expect(toastId).toBeDefined()
      expect(typeof toastId).toBe('string')
    })

    it('複数のトーストを追加できる', () => {
      const { addToast } = useErrorStore.getState()

      act(() => {
        addToast({ type: 'error', message: 'エラー1', duration: 5000 })
        addToast({ type: 'warning', message: '警告1', duration: 5000 })
        addToast({ type: 'success', message: '成功1', duration: 5000 })
      })

      const { toasts } = useErrorStore.getState()
      expect(toasts).toHaveLength(3)
    })
  })

  describe('removeToast', () => {
    it('指定したIDのトーストを削除できる', () => {
      const { addToast, removeToast } = useErrorStore.getState()

      let toastId: string = ''
      act(() => {
        toastId = addToast({
          type: 'error',
          message: 'テストエラー',
          duration: 5000,
        })
      })

      expect(useErrorStore.getState().toasts).toHaveLength(1)

      act(() => {
        removeToast(toastId)
      })

      expect(useErrorStore.getState().toasts).toHaveLength(0)
    })

    it('存在しないIDを指定しても安全に動作する', () => {
      const { addToast, removeToast } = useErrorStore.getState()

      act(() => {
        addToast({
          type: 'error',
          message: 'テストエラー',
          duration: 5000,
        })
      })

      act(() => {
        removeToast('non-existent-id')
      })

      expect(useErrorStore.getState().toasts).toHaveLength(1)
    })
  })

  describe('clearToasts', () => {
    it('全てのトーストをクリアできる', () => {
      const { addToast, clearToasts } = useErrorStore.getState()

      act(() => {
        addToast({ type: 'error', message: 'エラー1', duration: 5000 })
        addToast({ type: 'warning', message: '警告1', duration: 5000 })
        addToast({ type: 'success', message: '成功1', duration: 5000 })
      })

      expect(useErrorStore.getState().toasts).toHaveLength(3)

      act(() => {
        clearToasts()
      })

      expect(useErrorStore.getState().toasts).toHaveLength(0)
    })
  })

  describe('showError', () => {
    it('エラータイプのトーストを追加できる', () => {
      const { showError } = useErrorStore.getState()

      act(() => {
        showError('エラーメッセージ')
      })

      const { toasts } = useErrorStore.getState()
      expect(toasts).toHaveLength(1)
      expect(toasts[0].type).toBe('error')
      expect(toasts[0].message).toBe('エラーメッセージ')
    })

    it('カスタムdurationを指定できる', () => {
      const { showError } = useErrorStore.getState()

      act(() => {
        showError('エラー', 10000)
      })

      const { toasts } = useErrorStore.getState()
      expect(toasts[0].duration).toBe(10000)
    })

    it('デフォルトdurationは5000ms', () => {
      const { showError } = useErrorStore.getState()

      act(() => {
        showError('エラー')
      })

      const { toasts } = useErrorStore.getState()
      expect(toasts[0].duration).toBe(5000)
    })
  })

  describe('showErrorFromCode', () => {
    it('ROOM_NOT_FOUNDコードで適切なメッセージを表示', () => {
      const { showErrorFromCode } = useErrorStore.getState()

      act(() => {
        showErrorFromCode('ROOM_NOT_FOUND')
      })

      const { toasts } = useErrorStore.getState()
      expect(toasts).toHaveLength(1)
      expect(toasts[0].message).toBe('部屋が見つかりません')
      expect(toasts[0].type).toBe('error')
    })

    it('NOT_SET_NAMEコードで適切なメッセージを表示', () => {
      const { showErrorFromCode } = useErrorStore.getState()

      act(() => {
        showErrorFromCode('NOT_SET_NAME')
      })

      const { toasts } = useErrorStore.getState()
      expect(toasts[0].message).toBe('ニックネームを設定してください')
    })

    it('INSUFFICIENT_PLAYERSコードで適切なメッセージを表示', () => {
      const { showErrorFromCode } = useErrorStore.getState()

      act(() => {
        showErrorFromCode('INSUFFICIENT_PLAYERS')
      })

      const { toasts } = useErrorStore.getState()
      expect(toasts[0].message).toBe('プレイヤーが不足しています（3人以上必要）')
    })

    it('全てのエラーコードに対応している', () => {
      const { showErrorFromCode, clearToasts } = useErrorStore.getState()
      const errorCodes = [
        'ROOM_NOT_FOUND',
        'ROOM_MAX_PLAYERS',
        'NOT_HOST',
        'NOT_IN_ROOM',
        'YOU_IN_ROOM',
        'NOT_SET_NAME',
        'INSUFFICIENT_PLAYERS',
        'NOT_QUESTIONING_PHASE',
        'ALREADY_ANSWERED',
        'EMPTY_ANSWER',
        'NOT_VOTING_PHASE',
        'INVALID_VOTE_TARGET',
        'ALREADY_VOTED',
      ] as const

      errorCodes.forEach((code) => {
        act(() => {
          clearToasts()
          showErrorFromCode(code)
        })

        const { toasts } = useErrorStore.getState()
        expect(toasts).toHaveLength(1)
        expect(toasts[0].message).toBeTruthy()
        expect(toasts[0].type).toBe('error')
      })
    })
  })

  describe('showWarning', () => {
    it('警告タイプのトーストを追加できる', () => {
      const { showWarning } = useErrorStore.getState()

      act(() => {
        showWarning('警告メッセージ')
      })

      const { toasts } = useErrorStore.getState()
      expect(toasts).toHaveLength(1)
      expect(toasts[0].type).toBe('warning')
      expect(toasts[0].message).toBe('警告メッセージ')
    })
  })

  describe('showSuccess', () => {
    it('成功タイプのトーストを追加できる', () => {
      const { showSuccess } = useErrorStore.getState()

      act(() => {
        showSuccess('成功メッセージ')
      })

      const { toasts } = useErrorStore.getState()
      expect(toasts).toHaveLength(1)
      expect(toasts[0].type).toBe('success')
      expect(toasts[0].message).toBe('成功メッセージ')
    })
  })

  describe('showInfo', () => {
    it('情報タイプのトーストを追加できる', () => {
      const { showInfo } = useErrorStore.getState()

      act(() => {
        showInfo('情報メッセージ')
      })

      const { toasts } = useErrorStore.getState()
      expect(toasts).toHaveLength(1)
      expect(toasts[0].type).toBe('info')
      expect(toasts[0].message).toBe('情報メッセージ')
    })
  })
})
