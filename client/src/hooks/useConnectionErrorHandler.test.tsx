/**
 * useConnectionErrorHandler テスト
 *
 * WebSocket接続切断を検出し、名前入力ページへリダイレクトするフックのテスト
 */
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useConnectionStore, type ConnectionStatus } from '@/stores/connectionStore'
import { useErrorStore } from '@/stores/errorStore'
import { useConnectionErrorHandler } from './useConnectionErrorHandler'

// Next.js routerのモック
const mockPush = vi.fn()
let mockPathname = '/lobby'
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
    replace: vi.fn(),
    back: vi.fn(),
  }),
  usePathname: () => mockPathname,
}))

describe('useConnectionErrorHandler', () => {
  beforeEach(() => {
    // ストアをリセット
    act(() => {
      useConnectionStore.getState().reset()
      useErrorStore.getState().clearToasts()
    })
    mockPush.mockClear()
    mockPathname = '/lobby'
  })

  /**
   * ヘルパー: 接続状態を変更
   */
  const setStatus = (status: ConnectionStatus) => {
    act(() => {
      const store = useConnectionStore.getState()
      if (status === 'connecting') store.connect()
      else if (status === 'connected') store.setConnected()
      else if (status === 'disconnected') store.disconnect()
      else if (status === 'error') store.setError('Connection error')
    })
  }

  describe('接続切断時のリダイレクト', () => {
    it('connected → disconnected になったとき / にリダイレクトする', () => {
      // まず接続状態にする
      setStatus('connected')

      // フックをレンダリング
      renderHook(() => useConnectionErrorHandler())

      // 切断する
      setStatus('disconnected')

      expect(mockPush).toHaveBeenCalledWith('/')
    })

    it('connected → error になったとき / にリダイレクトする', () => {
      setStatus('connected')
      renderHook(() => useConnectionErrorHandler())
      setStatus('error')

      expect(mockPush).toHaveBeenCalledWith('/')
    })

    it('接続切断時にトーストを表示する', () => {
      setStatus('connected')
      renderHook(() => useConnectionErrorHandler())
      setStatus('disconnected')

      const toasts = useErrorStore.getState().toasts
      expect(toasts).toHaveLength(1)
      expect(toasts[0].type).toBe('warning')
      expect(toasts[0].message).toContain('接続')
    })
  })

  describe('リダイレクトしないケース', () => {
    it('名前入力ページ（/）にいる場合はリダイレクトしない', () => {
      mockPathname = '/'
      setStatus('connected')
      renderHook(() => useConnectionErrorHandler())
      setStatus('disconnected')

      expect(mockPush).not.toHaveBeenCalled()
    })

    it('初期状態（未接続）ではリダイレクトしない', () => {
      // 初期状態のまま（一度もconnectedになっていない）
      renderHook(() => useConnectionErrorHandler())

      // disconnectedのまま何も起こらない
      expect(mockPush).not.toHaveBeenCalled()
    })

    it('connecting状態ではリダイレクトしない', () => {
      setStatus('connecting')
      renderHook(() => useConnectionErrorHandler())

      // connecting状態のままでもリダイレクトしない
      expect(mockPush).not.toHaveBeenCalled()
    })

    it('connecting → disconnected ではリダイレクトしない（一度もconnectedになっていない）', () => {
      setStatus('connecting')
      renderHook(() => useConnectionErrorHandler())
      setStatus('disconnected')

      // 一度もconnectedになっていないのでリダイレクトしない
      expect(mockPush).not.toHaveBeenCalled()
    })
  })

  describe('ストアリセット', () => {
    it('リダイレクト時に connectionStore.reset() を呼ぶ', () => {
      setStatus('connected')
      const resetSpy = vi.spyOn(useConnectionStore.getState(), 'reset')

      renderHook(() => useConnectionErrorHandler())
      setStatus('disconnected')

      expect(resetSpy).toHaveBeenCalled()
      resetSpy.mockRestore()
    })
  })

  describe('複数回の接続・切断サイクル', () => {
    it('再接続後に切断した場合もリダイレクトする', () => {
      setStatus('connected')
      renderHook(() => useConnectionErrorHandler())

      // 1回目の切断
      setStatus('disconnected')
      expect(mockPush).toHaveBeenCalledTimes(1)
      mockPush.mockClear()

      // 再接続
      setStatus('connected')

      // 2回目の切断
      setStatus('disconnected')
      expect(mockPush).toHaveBeenCalledTimes(1)
    })
  })
})
