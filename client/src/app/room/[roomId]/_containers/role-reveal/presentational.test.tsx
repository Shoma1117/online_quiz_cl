/**
 * RoleRevealPresentation テスト
 *
 * 役職表示のPresentationalコンポーネントテスト
 * TDD: Red Phase - テストを先に書く
 *
 * @see docs/specs/client-tdd/tasks.md - 7.2 RoleReveal
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {
  RoleRevealPresentation,
  type RoleRevealPresentationProps,
} from './presentational'

describe('RoleRevealPresentation', () => {
  const defaultProps: RoleRevealPresentationProps = {
    role: 'CITIZEN',
    topic: undefined,
    onConfirm: vi.fn(),
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('市民役職表示', () => {
    it('role="CITIZEN"で市民と表示される', () => {
      render(<RoleRevealPresentation {...defaultProps} role="CITIZEN" />)

      // 役職名として「市民」が表示される（完全一致）
      expect(screen.getByText('市民')).toBeInTheDocument()
    })

    it('市民の場合、お題セクションは表示されない', () => {
      render(
        <RoleRevealPresentation {...defaultProps} role="CITIZEN" topic={undefined} />
      )

      // お題セクション（「お題」ラベル）がないことを確認
      expect(screen.queryByText('お題')).not.toBeInTheDocument()
    })
  })

  describe('インサイダー役職表示', () => {
    it('role="INSIDER"でインサイダーと表示される', () => {
      render(
        <RoleRevealPresentation {...defaultProps} role="INSIDER" topic="りんご" />
      )

      // 役職名として「インサイダー」が表示される（完全一致）
      expect(screen.getByText('インサイダー')).toBeInTheDocument()
    })

    it('インサイダーの場合、お題が表示される', () => {
      render(
        <RoleRevealPresentation {...defaultProps} role="INSIDER" topic="りんご" />
      )

      expect(screen.getByText('お題')).toBeInTheDocument()
      expect(screen.getByText('りんご')).toBeInTheDocument()
    })
  })

  describe('お題表示条件', () => {
    it('topic=undefinedの場合、お題セクションは表示されない', () => {
      render(
        <RoleRevealPresentation {...defaultProps} role="CITIZEN" topic={undefined} />
      )

      // 「お題」ラベルがないことを確認
      expect(screen.queryByText('お題')).not.toBeInTheDocument()
    })

    it('topicがある場合、お題が表示される', () => {
      render(
        <RoleRevealPresentation {...defaultProps} role="INSIDER" topic="バナナ" />
      )

      expect(screen.getByText('お題')).toBeInTheDocument()
      expect(screen.getByText('バナナ')).toBeInTheDocument()
    })
  })

  describe('確認ボタン', () => {
    it('確認ボタンが表示される', () => {
      render(<RoleRevealPresentation {...defaultProps} />)

      expect(
        screen.getByRole('button', { name: /確認|OK|了解|わかった/i })
      ).toBeInTheDocument()
    })

    it('確認ボタンクリックでonConfirmが呼ばれる', async () => {
      const onConfirm = vi.fn()
      render(<RoleRevealPresentation {...defaultProps} onConfirm={onConfirm} />)

      const confirmButton = screen.getByRole('button', {
        name: /確認|OK|了解|わかった/i,
      })
      await userEvent.click(confirmButton)

      expect(onConfirm).toHaveBeenCalledTimes(1)
    })
  })

  describe('役職説明', () => {
    it('市民の場合、市民の役割説明が表示される', () => {
      render(<RoleRevealPresentation {...defaultProps} role="CITIZEN" />)

      // 市民の説明（質問してお題を当てる）
      expect(
        screen.getByText(/質問|お題を当て|推理/)
      ).toBeInTheDocument()
    })

    it('インサイダーの場合、インサイダーの役割説明が表示される', () => {
      render(
        <RoleRevealPresentation {...defaultProps} role="INSIDER" topic="りんご" />
      )

      // インサイダーの説明（正体を隠す、バレないように）
      expect(
        screen.getByText(/バレない|隠す|誘導/)
      ).toBeInTheDocument()
    })
  })
})
