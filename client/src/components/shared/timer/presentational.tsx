/**
 * TimerPresentation
 *
 * タイマーのPresentationalコンポーネント
 * 残り時間をMM:SS形式で表示し、閾値に応じてスタイルを変更
 *
 * @see docs/specs/client-tdd/tasks.md - 8.2 Timerコンポーネント
 */

export interface TimerPresentationProps {
  timeRemaining: number
  warningThreshold?: number
  urgentThreshold?: number
}

type TimerStatus = 'normal' | 'warning' | 'urgent'

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

function getStatus(
  timeRemaining: number,
  warningThreshold: number,
  urgentThreshold: number
): TimerStatus {
  if (timeRemaining <= urgentThreshold) {
    return 'urgent'
  }
  if (timeRemaining <= warningThreshold) {
    return 'warning'
  }
  return 'normal'
}

function getStatusClassName(status: TimerStatus): string {
  switch (status) {
    case 'urgent':
      return 'text-red-600 font-bold animate-pulse urgent'
    case 'warning':
      return 'text-amber-500 font-semibold warning'
    default:
      return 'text-gray-900 normal'
  }
}

export function TimerPresentation({
  timeRemaining,
  warningThreshold = 30,
  urgentThreshold = 10,
}: TimerPresentationProps) {
  const status = getStatus(timeRemaining, warningThreshold, urgentThreshold)
  const formattedTime = formatTime(timeRemaining)
  const statusClassName = getStatusClassName(status)

  return (
    <div
      data-testid="timer"
      data-status={status}
      role="timer"
      aria-live="polite"
      aria-label={`残り時間 ${formattedTime}`}
      className={`text-2xl font-mono tabular-nums ${statusClassName}`}
    >
      <time dateTime={`PT${timeRemaining}S`}>{formattedTime}</time>
    </div>
  )
}
