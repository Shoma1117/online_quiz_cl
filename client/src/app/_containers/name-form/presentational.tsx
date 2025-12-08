/**
 * NameFormPresentation
 *
 * 名前入力フォームのPresentationalコンポーネント
 * TDD: Red Phase - 最小限のスタブ実装
 *
 * @see docs/specs/client-tdd/tasks.md - 3.2 名前入力フォーム Presentational 実装
 */

export interface NameFormPresentationProps {
  value: string
  error?: string
  isLoading: boolean
  onChange: (value: string) => void
  onSubmit: () => void
}

/**
 * 名前入力フォームのPresentation Component
 * - 純粋なUIコンポーネント（propsのみに依存）
 * - Container Componentから呼び出される
 */
export function NameFormPresentation(_props: NameFormPresentationProps) {
  // TODO: Issue #10 で実装
  return null
}
