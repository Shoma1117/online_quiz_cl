/**
 * TimerPresentation テスト
 *
 * タイマーのPresentationalコンポーネントテスト
 * TDD: Red Phase - テストを先に書く
 *
 * @see docs/specs/client-tdd/tasks.md - 8.2 Timerコンポーネント
 */
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { TimerPresentation } from './presentational'

describe('TimerPresentation', () => {
  const defaultProps = {
    timeRemaining: 60,
    warningThreshold: 30,
    urgentThreshold: 10,
  }

  describe('カウントダウン表示', () => {
    it('残り時間が表示される', () => {
      render(<TimerPresentation {...defaultProps} timeRemaining={60} />)

      expect(screen.getByText('01:00')).toBeInTheDocument()
    })

    it('残り時間が0の場合、00:00が表示される', () => {
      render(<TimerPresentation {...defaultProps} timeRemaining={0} />)

      expect(screen.getByText('00:00')).toBeInTheDocument()
    })

    it('残り時間が90秒の場合、01:30が表示される', () => {
      render(<TimerPresentation {...defaultProps} timeRemaining={90} />)

      expect(screen.getByText('01:30')).toBeInTheDocument()
    })

    it('残り時間が5秒の場合、00:05が表示される', () => {
      render(<TimerPresentation {...defaultProps} timeRemaining={5} />)

      expect(screen.getByText('00:05')).toBeInTheDocument()
    })
  })

  describe('時間フォーマット表示（MM:SS形式）', () => {
    it('120秒は02:00と表示される', () => {
      render(<TimerPresentation {...defaultProps} timeRemaining={120} />)

      expect(screen.getByText('02:00')).toBeInTheDocument()
    })

    it('65秒は01:05と表示される', () => {
      render(<TimerPresentation {...defaultProps} timeRemaining={65} />)

      expect(screen.getByText('01:05')).toBeInTheDocument()
    })

    it('9秒は00:09と表示される', () => {
      render(<TimerPresentation {...defaultProps} timeRemaining={9} />)

      expect(screen.getByText('00:09')).toBeInTheDocument()
    })
  })

  describe('残り30秒警告スタイル', () => {
    it('timeRemaining <= 30 の場合、警告スタイルが適用される', () => {
      render(<TimerPresentation {...defaultProps} timeRemaining={30} />)

      const timer = screen.getByTestId('timer')
      expect(timer).toHaveAttribute('data-status', 'warning')
    })

    it('timeRemaining = 25 の場合、警告スタイルが適用される', () => {
      render(<TimerPresentation {...defaultProps} timeRemaining={25} />)

      const timer = screen.getByTestId('timer')
      expect(timer).toHaveAttribute('data-status', 'warning')
    })

    it('timeRemaining > 30 の場合、警告スタイルが適用されない', () => {
      render(<TimerPresentation {...defaultProps} timeRemaining={31} />)

      const timer = screen.getByTestId('timer')
      expect(timer).toHaveAttribute('data-status', 'normal')
    })
  })

  describe('残り10秒緊急スタイル', () => {
    it('timeRemaining <= 10 の場合、緊急スタイルが適用される', () => {
      render(<TimerPresentation {...defaultProps} timeRemaining={10} />)

      const timer = screen.getByTestId('timer')
      expect(timer).toHaveAttribute('data-status', 'urgent')
    })

    it('timeRemaining = 5 の場合、緊急スタイルが適用される', () => {
      render(<TimerPresentation {...defaultProps} timeRemaining={5} />)

      const timer = screen.getByTestId('timer')
      expect(timer).toHaveAttribute('data-status', 'urgent')
    })

    it('timeRemaining = 0 の場合、緊急スタイルが適用される', () => {
      render(<TimerPresentation {...defaultProps} timeRemaining={0} />)

      const timer = screen.getByTestId('timer')
      expect(timer).toHaveAttribute('data-status', 'urgent')
    })

    it('timeRemaining = 11 の場合、緊急スタイルではなく警告スタイルが適用される', () => {
      render(<TimerPresentation {...defaultProps} timeRemaining={11} />)

      const timer = screen.getByTestId('timer')
      expect(timer).toHaveAttribute('data-status', 'warning')
    })
  })

  describe('カスタム閾値', () => {
    it('カスタムwarningThresholdが適用される', () => {
      render(
        <TimerPresentation
          timeRemaining={45}
          warningThreshold={50}
          urgentThreshold={10}
        />
      )

      const timer = screen.getByTestId('timer')
      expect(timer).toHaveAttribute('data-status', 'warning')
    })

    it('カスタムurgentThresholdが適用される', () => {
      render(
        <TimerPresentation
          timeRemaining={15}
          warningThreshold={30}
          urgentThreshold={20}
        />
      )

      const timer = screen.getByTestId('timer')
      expect(timer).toHaveAttribute('data-status', 'urgent')
    })
  })

  describe('アクセシビリティ', () => {
    it('time要素が使用されている', () => {
      render(<TimerPresentation {...defaultProps} />)

      const timeElement = screen.getByRole('timer')
      expect(timeElement).toBeInTheDocument()
    })

    it('aria-liveが設定されている', () => {
      render(<TimerPresentation {...defaultProps} />)

      const timer = screen.getByTestId('timer')
      expect(timer).toHaveAttribute('aria-live', 'polite')
    })

    it('aria-labelが設定されている', () => {
      render(<TimerPresentation {...defaultProps} />)

      const timer = screen.getByTestId('timer')
      expect(timer).toHaveAttribute('aria-label')
    })
  })

  describe('視覚的スタイル', () => {
    it('normalステータスには通常のスタイルクラスが適用される', () => {
      render(<TimerPresentation {...defaultProps} timeRemaining={60} />)

      const timer = screen.getByTestId('timer')
      expect(timer.className).toMatch(/normal|text-/)
    })

    it('warningステータスには警告のスタイルクラスが適用される', () => {
      render(<TimerPresentation {...defaultProps} timeRemaining={25} />)

      const timer = screen.getByTestId('timer')
      expect(timer.className).toMatch(/warning|yellow|amber/)
    })

    it('urgentステータスには緊急のスタイルクラスが適用される', () => {
      render(<TimerPresentation {...defaultProps} timeRemaining={5} />)

      const timer = screen.getByTestId('timer')
      expect(timer.className).toMatch(/urgent|red/)
    })
  })
})
