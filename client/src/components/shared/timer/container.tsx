/**
 * TimerContainer
 *
 * タイマーのContainerコンポーネント
 * GameStoreのtimeRemainingと連携し、onTimeUpコールバックを処理
 *
 * @see docs/specs/client-tdd/tasks.md - 8.2 Timerコンポーネント
 */
'use client'

import { useEffect, useRef } from 'react'
import { useGameStore } from '@/stores/gameStore'
import { TimerPresentation } from './presentational'

export interface TimerContainerProps {
  warningThreshold?: number
  urgentThreshold?: number
  onTimeUp?: () => void
}

export function TimerContainer({
  warningThreshold = 30,
  urgentThreshold = 10,
  onTimeUp,
}: TimerContainerProps) {
  const timeRemaining = useGameStore((state) => state.timeRemaining)
  const hasCalledOnTimeUp = useRef(false)
  const prevTimeRemaining = useRef(timeRemaining)

  useEffect(() => {
    // timeRemainingが0より大きくなった場合、onTimeUp呼び出しフラグをリセット
    if (prevTimeRemaining.current === 0 && timeRemaining > 0) {
      hasCalledOnTimeUp.current = false
    }

    // timeRemainingが0になった場合にonTimeUpを呼び出す（重複呼び出し防止）
    if (timeRemaining === 0 && !hasCalledOnTimeUp.current && onTimeUp) {
      hasCalledOnTimeUp.current = true
      onTimeUp()
    }

    prevTimeRemaining.current = timeRemaining
  }, [timeRemaining, onTimeUp])

  return (
    <TimerPresentation
      timeRemaining={timeRemaining}
      warningThreshold={warningThreshold}
      urgentThreshold={urgentThreshold}
    />
  )
}
