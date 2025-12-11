/**
 * TimerContainer テスト
 *
 * タイマーのContainerコンポーネントテスト
 * TDD: Red Phase - テストを先に書く
 *
 * @see docs/specs/client-tdd/tasks.md - 8.2 Timerコンポーネント
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import { TimerContainer } from './container'
import { useGameStore } from '@/stores/gameStore'

describe('TimerContainer', () => {
  beforeEach(() => {
    useGameStore.getState().reset()
  })

  describe('GameStore連携', () => {
    it('GameStoreのtimeRemainingがPresentationalに渡される', () => {
      useGameStore.getState().setTimeRemaining(60)

      render(<TimerContainer />)

      expect(screen.getByText('01:00')).toBeInTheDocument()
    })

    it('GameStoreのtimeRemainingが更新されると表示も更新される', () => {
      useGameStore.getState().setTimeRemaining(60)

      render(<TimerContainer />)
      expect(screen.getByText('01:00')).toBeInTheDocument()

      act(() => {
        useGameStore.getState().setTimeRemaining(30)
      })

      expect(screen.getByText('00:30')).toBeInTheDocument()
    })

    it('初期状態（timeRemaining=0）で00:00が表示される', () => {
      render(<TimerContainer />)

      expect(screen.getByText('00:00')).toBeInTheDocument()
    })
  })

  describe('カスタム閾値Props', () => {
    it('warningThresholdがPresentationalに渡される', () => {
      useGameStore.getState().setTimeRemaining(45)

      render(<TimerContainer warningThreshold={50} />)

      const timer = screen.getByTestId('timer')
      expect(timer).toHaveAttribute('data-status', 'warning')
    })

    it('urgentThresholdがPresentationalに渡される', () => {
      useGameStore.getState().setTimeRemaining(15)

      render(<TimerContainer urgentThreshold={20} />)

      const timer = screen.getByTestId('timer')
      expect(timer).toHaveAttribute('data-status', 'urgent')
    })

    it('デフォルトの閾値が使用される', () => {
      useGameStore.getState().setTimeRemaining(25)

      render(<TimerContainer />)

      const timer = screen.getByTestId('timer')
      // デフォルト: warningThreshold=30, urgentThreshold=10
      // 25秒 <= 30 かつ 25秒 > 10 なので warning
      expect(timer).toHaveAttribute('data-status', 'warning')
    })
  })

  describe('onTimeUpコールバック', () => {
    it('timeRemainingが0になった時にonTimeUpが呼ばれる', () => {
      const onTimeUp = vi.fn()
      useGameStore.getState().setTimeRemaining(1)

      render(<TimerContainer onTimeUp={onTimeUp} />)
      expect(onTimeUp).not.toHaveBeenCalled()

      act(() => {
        useGameStore.getState().setTimeRemaining(0)
      })

      expect(onTimeUp).toHaveBeenCalledTimes(1)
    })

    it('timeRemainingが0のまま更新されてもonTimeUpは重複して呼ばれない', () => {
      const onTimeUp = vi.fn()
      useGameStore.getState().setTimeRemaining(0)

      render(<TimerContainer onTimeUp={onTimeUp} />)

      // 最初の0で1回呼ばれる
      expect(onTimeUp).toHaveBeenCalledTimes(1)

      // 再度0を設定しても追加で呼ばれない
      act(() => {
        useGameStore.getState().setTimeRemaining(0)
      })

      // まだ1回のまま
      expect(onTimeUp).toHaveBeenCalledTimes(1)
    })

    it('onTimeUpが指定されていない場合はエラーにならない', () => {
      useGameStore.getState().setTimeRemaining(0)

      expect(() => {
        render(<TimerContainer />)
      }).not.toThrow()
    })

    it('timeRemainingが0から1以上になるとonTimeUpの呼び出しがリセットされる', () => {
      const onTimeUp = vi.fn()
      useGameStore.getState().setTimeRemaining(1)

      render(<TimerContainer onTimeUp={onTimeUp} />)

      // 0になると呼ばれる
      act(() => {
        useGameStore.getState().setTimeRemaining(0)
      })
      expect(onTimeUp).toHaveBeenCalledTimes(1)

      // 再度タイマーが始まる（リセット）
      act(() => {
        useGameStore.getState().setTimeRemaining(5)
      })

      // もう一度0になると再度呼ばれる
      act(() => {
        useGameStore.getState().setTimeRemaining(0)
      })
      expect(onTimeUp).toHaveBeenCalledTimes(2)
    })
  })

  describe('アクセシビリティ', () => {
    it('role="timer"要素がレンダリングされる', () => {
      useGameStore.getState().setTimeRemaining(60)

      render(<TimerContainer />)

      expect(screen.getByRole('timer')).toBeInTheDocument()
    })

    it('aria-live属性が設定されている', () => {
      useGameStore.getState().setTimeRemaining(60)

      render(<TimerContainer />)

      const timer = screen.getByTestId('timer')
      expect(timer).toHaveAttribute('aria-live', 'polite')
    })
  })
})
