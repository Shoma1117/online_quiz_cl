/**
 * useErrorHandler テスト
 *
 * WebSocketエラーを処理し、トースト表示やリダイレクトを行うフックのテスト
 */
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useErrorStore } from '@/stores/errorStore'
import { useErrorHandler } from './useErrorHandler'

// Next.js routerのモック
const mockPush = vi.fn()
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
    replace: vi.fn(),
    back: vi.fn(),
  }),
}))

// WebSocketコンテキストのモック
vi.mock('@/components/providers/websocket-provider', () => ({
  useWebSocket: () => ({
    subscribe: vi.fn(),
    unsubscribe: vi.fn(),
  }),
}))

describe('useErrorHandler', () => {
  beforeEach(() => {
    act(() => {
      useErrorStore.getState().clearToasts()
    })
    mockPush.mockClear()
  })

  describe('handleError', () => {
    it('NOT_SET_NAMEエラーで名前設定画面にリダイレクト', () => {
      const { result } = renderHook(() => useErrorHandler())

      act(() => {
        result.current.handleError({
          type: 'NOT_SET_NAME',
          message: 'ニックネームを設定してください',
        })
      })

      expect(mockPush).toHaveBeenCalledWith('/')
      expect(useErrorStore.getState().toasts).toHaveLength(1)
      expect(useErrorStore.getState().toasts[0].message).toBe('ニックネームを設定してください')
    })

    it('ROOM_NOT_FOUNDエラーでロビーにリダイレクト', () => {
      const { result } = renderHook(() => useErrorHandler())

      act(() => {
        result.current.handleError({
          type: 'ROOM_NOT_FOUND',
          message: '部屋が見つかりません',
        })
      })

      expect(mockPush).toHaveBeenCalledWith('/lobby')
      expect(useErrorStore.getState().toasts).toHaveLength(1)
    })

    it('NOT_IN_ROOMエラーでロビーにリダイレクト', () => {
      const { result } = renderHook(() => useErrorHandler())

      act(() => {
        result.current.handleError({
          type: 'NOT_IN_ROOM',
          message: 'ルームに参加していません',
        })
      })

      expect(mockPush).toHaveBeenCalledWith('/lobby')
      expect(useErrorStore.getState().toasts).toHaveLength(1)
    })

    it('NOT_HOSTエラーはトースト表示のみ（リダイレクトなし）', () => {
      const { result } = renderHook(() => useErrorHandler())

      act(() => {
        result.current.handleError({
          type: 'NOT_HOST',
          message: 'ホストのみ実行できます',
        })
      })

      expect(mockPush).not.toHaveBeenCalled()
      expect(useErrorStore.getState().toasts).toHaveLength(1)
      expect(useErrorStore.getState().toasts[0].message).toBe('ホストのみ実行できます')
    })

    it('INSUFFICIENT_PLAYERSエラーはトースト表示のみ', () => {
      const { result } = renderHook(() => useErrorHandler())

      act(() => {
        result.current.handleError({
          type: 'INSUFFICIENT_PLAYERS',
          message: 'プレイヤーが不足しています（3人以上必要）',
        })
      })

      expect(mockPush).not.toHaveBeenCalled()
      expect(useErrorStore.getState().toasts).toHaveLength(1)
    })

    it('NOT_QUESTIONING_PHASEエラーはトースト表示のみ', () => {
      const { result } = renderHook(() => useErrorHandler())

      act(() => {
        result.current.handleError({
          type: 'NOT_QUESTIONING_PHASE',
          message: '質問フェーズではありません',
        })
      })

      expect(mockPush).not.toHaveBeenCalled()
      expect(useErrorStore.getState().toasts).toHaveLength(1)
    })

    it('NOT_VOTING_PHASEエラーはトースト表示のみ', () => {
      const { result } = renderHook(() => useErrorHandler())

      act(() => {
        result.current.handleError({
          type: 'NOT_VOTING_PHASE',
          message: '投票フェーズではありません',
        })
      })

      expect(mockPush).not.toHaveBeenCalled()
      expect(useErrorStore.getState().toasts).toHaveLength(1)
    })

    it('ALREADY_VOTEDエラーはトースト表示のみ', () => {
      const { result } = renderHook(() => useErrorHandler())

      act(() => {
        result.current.handleError({
          type: 'ALREADY_VOTED',
          message: '既に投票済みです',
        })
      })

      expect(mockPush).not.toHaveBeenCalled()
      expect(useErrorStore.getState().toasts).toHaveLength(1)
    })
  })
})
