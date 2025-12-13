/**
 * NameFormPresentation
 *
 * 名前入力フォームのPresentationalコンポーネント
 * - 純粋なUIコンポーネント（propsのみに依存）
 * - Container Componentから呼び出される
 *
 * @see docs/nextjs-basic-principle/part_2_container_presentational_pattern.md
 */

import { useId, type FormEvent } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'

export interface NameFormPresentationProps {
  value: string
  error?: string
  isLoading: boolean
  onChange: (value: string) => void
  onSubmit: () => void
}

/**
 * 名前入力フォームのPresentation Component
 */
export function NameFormPresentation({
  value,
  error,
  isLoading,
  onChange,
  onSubmit,
}: NameFormPresentationProps) {
  const inputId = useId()
  const errorId = useId()
  const hasError = Boolean(error)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    onSubmit()
  }

  return (
    <div className="flex flex-col items-center gap-8 animate-fade-in-up">
      {/* Game Title with NEON NOIR styling */}
      <div className="text-center">
        <h1 className="font-display text-4xl md:text-6xl font-bold uppercase tracking-wider text-neon-cyan text-glow-cyan">
          INSIDER GAME
        </h1>
        <p className="mt-2 text-text-secondary font-display text-lg">
          インサイダーゲーム
        </p>
      </div>

      {/* Form wrapped in elevated Card */}
      <Card variant="elevated" className="w-full max-w-sm">
        <CardContent>
          <form
            role="form"
            onSubmit={handleSubmit}
            className="flex flex-col gap-4"
          >
            <div className="flex flex-col gap-2">
              <Label htmlFor={inputId}>ニックネーム</Label>
              <Input
                id={inputId}
                type="text"
                placeholder="ニックネームを入力"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                disabled={isLoading}
                aria-invalid={hasError}
                aria-describedby={hasError ? errorId : undefined}
              />
              {hasError && (
                <p
                  id={errorId}
                  role="alert"
                  className="text-sm text-destructive"
                >
                  {error}
                </p>
              )}
            </div>

            <Button
              type="submit"
              variant="neon"
              disabled={isLoading}
            >
              {isLoading ? '送信中...' : '参加する'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
