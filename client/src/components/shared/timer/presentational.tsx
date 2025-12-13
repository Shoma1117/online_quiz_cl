/**
 * TimerPresentation
 *
 * タイマーのPresentationalコンポーネント
 * 残り時間をMM:SS形式で表示し、閾値に応じてスタイルを変更
 * NEON NOIR: 円形コンテナとリング、ステータス別のグロー効果
 *
 * @see docs/specs/client-tdd/tasks.md - 8.2 Timerコンポーネント
 * @see docs/specs/frontend-redesign/design-spec.md - Timer Component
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

/**
 * NEON NOIR: ステータス別のスタイル
 * - normal: シアン（Citizen色）
 * - warning: ゴールド + neon-pulse アニメーション
 * - urgent: レッド + urgent-pulse アニメーション
 */
function getStatusStyles(status: TimerStatus): {
  containerClass: string
  textClass: string
  ringClass: string
} {
  switch (status) {
    case 'urgent':
      return {
        containerClass: 'animate-urgent-pulse urgent',
        textClass: 'text-neon-red text-glow-red font-bold',
        ringClass: 'ring-neon-red/50 shadow-[0_0_20px_var(--glow-red)]',
      }
    case 'warning':
      return {
        containerClass: 'animate-neon-pulse warning',
        textClass: 'text-neon-gold text-glow-gold font-semibold',
        ringClass: 'ring-neon-gold/30 shadow-[0_0_15px_var(--glow-gold)]',
      }
    default:
      return {
        containerClass: 'normal',
        textClass: 'text-neon-cyan font-medium',
        ringClass: 'ring-neon-cyan/30',
      }
  }
}

export function TimerPresentation({
  timeRemaining,
  warningThreshold = 30,
  urgentThreshold = 10,
}: TimerPresentationProps) {
  const status = getStatus(timeRemaining, warningThreshold, urgentThreshold)
  const formattedTime = formatTime(timeRemaining)
  const { containerClass, textClass, ringClass } = getStatusStyles(status)

  return (
    <div
      data-testid="timer"
      data-status={status}
      role="timer"
      aria-live="polite"
      aria-label={`残り時間 ${formattedTime}`}
      className={`
        flex items-center justify-center
        w-20 h-20 rounded-full
        bg-bg-surface/80 backdrop-blur-sm
        ring-2 ${ringClass}
        transition-all duration-300
        ${containerClass}
      `}
    >
      <time
        dateTime={`PT${timeRemaining}S`}
        className={`text-2xl font-mono tabular-nums ${textClass}`}
      >
        {formattedTime}
      </time>
    </div>
  )
}
