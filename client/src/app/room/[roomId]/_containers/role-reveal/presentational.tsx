/**
 * RoleRevealPresentation
 *
 * 役職表示のPresentationalコンポーネント
 * - 純粋なUIコンポーネント（propsのみに依存）
 * - Container Componentから呼び出される
 * - NEON NOIRデザインシステム適用
 *
 * @see docs/nextjs-basic-principle/part_2_container_presentational_pattern.md
 * @see docs/specs/frontend-redesign/design-spec.md - Role Reveal Screen
 */

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import type { Role } from '@/types/websocket'

export interface RoleRevealPresentationProps {
  role: Role
  topic?: string
  onConfirm: () => void
}

/**
 * 役職表示のPresentation Component
 *
 * NEON NOIR Design:
 * - T033: Role-based Card variant (citizen=cyan glow, insider=magenta glow)
 * - T034: Role name with Rajdhani font and text-glow effect
 * - T035: Scale-in entrance animation for card
 * - T036: Glow-reveal animation for role text
 * - T037: Topic display with elevated card and gold accent
 * - T038: Confirm button with neon (citizen) or danger (insider) variant
 */
export function RoleRevealPresentation({
  role,
  topic,
  onConfirm,
}: RoleRevealPresentationProps) {
  const isInsider = role === 'INSIDER'

  return (
    <Card
      className="w-full max-w-md mx-auto animate-scale-in"
      variant={isInsider ? 'insider' : 'citizen'}
    >
      <CardHeader>
        <CardTitle className="text-center font-display text-xl">あなたの役職</CardTitle>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* 役職表示 */}
        <div className="text-center">
          <div
            className={`text-4xl font-display font-bold mb-2 uppercase tracking-wider animate-glow-reveal ${
              isInsider
                ? 'text-neon-magenta text-glow-magenta'
                : 'text-neon-cyan text-glow-cyan'
            }`}
          >
            {isInsider ? 'インサイダー' : '市民'}
          </div>
          <p className="text-text-secondary">
            {isInsider
              ? 'あなたはインサイダーです。バレないように市民を誘導しましょう。'
              : 'あなたは市民です。質問してお題を当てましょう。'}
          </p>
        </div>

        {/* お題表示（インサイダーのみ） */}
        {topic && (
          <Card variant="elevated" className="text-center p-4">
            <p className="text-sm text-neon-gold font-medium mb-1">お題</p>
            <p className="text-2xl font-display font-bold text-neon-gold text-glow-gold">{topic}</p>
          </Card>
        )}

        {/* 確認ボタン */}
        <Button
          onClick={onConfirm}
          className="w-full"
          size="lg"
          variant={isInsider ? 'danger' : 'neon'}
        >
          確認
        </Button>
      </CardContent>
    </Card>
  )
}
