/**
 * RoleRevealPresentation
 *
 * 役職表示のPresentationalコンポーネント
 * - 純粋なUIコンポーネント（propsのみに依存）
 * - Container Componentから呼び出される
 *
 * @see docs/nextjs-basic-principle/part_2_container_presentational_pattern.md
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
 */
export function RoleRevealPresentation({
  role,
  topic,
  onConfirm,
}: RoleRevealPresentationProps) {
  const isInsider = role === 'INSIDER'

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="text-center">あなたの役職</CardTitle>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* 役職表示 */}
        <div className="text-center">
          <div
            className={`text-4xl font-bold mb-2 ${
              isInsider ? 'text-destructive' : 'text-primary'
            }`}
          >
            {isInsider ? 'インサイダー' : '市民'}
          </div>
          <p className="text-muted-foreground">
            {isInsider
              ? 'あなたはインサイダーです。バレないように市民を誘導しましょう。'
              : 'あなたは市民です。質問してお題を当てましょう。'}
          </p>
        </div>

        {/* お題表示（インサイダーのみ） */}
        {topic && (
          <div className="text-center p-4 rounded-lg bg-muted">
            <p className="text-sm text-muted-foreground mb-1">お題</p>
            <p className="text-2xl font-bold">{topic}</p>
          </div>
        )}

        {/* 確認ボタン */}
        <Button onClick={onConfirm} className="w-full" size="lg">
          確認
        </Button>
      </CardContent>
    </Card>
  )
}
