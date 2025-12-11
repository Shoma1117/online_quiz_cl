/**
 * NameFormPresentation テスト
 *
 * 名前入力フォームのPresentationalコンポーネントテスト
 * TDD: Red Phase - テストを先に書く
 *
 * @see docs/specs/client-tdd/tasks.md - 3.1 名前入力フォーム Presentational テスト
 */
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { NameFormPresentation } from './presentational'

describe('NameFormPresentation', () => {
  const defaultProps = {
    value: '',
    isLoading: false,
    onChange: vi.fn(),
    onSubmit: vi.fn(),
  }

  describe('名前入力フィールド表示', () => {
    it('名前入力フィールドが表示される', () => {
      render(<NameFormPresentation {...defaultProps} />)

      const input = screen.getByRole('textbox', { name: /ニックネーム/i })
      expect(input).toBeInTheDocument()
    })

    it('入力フィールドにプレースホルダーが表示される', () => {
      render(<NameFormPresentation {...defaultProps} />)

      const input = screen.getByPlaceholderText(/ニックネームを入力/i)
      expect(input).toBeInTheDocument()
    })

    it('value propが入力フィールドに反映される', () => {
      render(<NameFormPresentation {...defaultProps} value="テストユーザー" />)

      const input = screen.getByRole('textbox', { name: /ニックネーム/i })
      expect(input).toHaveValue('テストユーザー')
    })

    it('入力時にonChangeが呼ばれる', async () => {
      const onChange = vi.fn()
      render(<NameFormPresentation {...defaultProps} onChange={onChange} />)

      const input = screen.getByRole('textbox', { name: /ニックネーム/i })
      await userEvent.type(input, 'テスト')

      expect(onChange).toHaveBeenCalled()
    })
  })

  describe('送信ボタン表示', () => {
    it('送信ボタンが表示される', () => {
      render(<NameFormPresentation {...defaultProps} />)

      const button = screen.getByRole('button', { name: /参加する|決定|送信/i })
      expect(button).toBeInTheDocument()
    })

    it('送信ボタンがクリック可能である', () => {
      render(<NameFormPresentation {...defaultProps} />)

      const button = screen.getByRole('button', { name: /参加する|決定|送信/i })
      expect(button).not.toBeDisabled()
    })
  })

  describe('onSubmit コールバック呼び出し', () => {
    it('フォーム送信時にonSubmitが呼ばれる', async () => {
      const onSubmit = vi.fn()
      render(<NameFormPresentation {...defaultProps} onSubmit={onSubmit} />)

      const form = screen.getByRole('form')
      fireEvent.submit(form)

      expect(onSubmit).toHaveBeenCalledTimes(1)
    })

    it('ボタンクリック時にonSubmitが呼ばれる', async () => {
      const onSubmit = vi.fn()
      render(<NameFormPresentation {...defaultProps} onSubmit={onSubmit} />)

      const button = screen.getByRole('button', { name: /参加する|決定|送信/i })
      await userEvent.click(button)

      expect(onSubmit).toHaveBeenCalledTimes(1)
    })

    it('Enterキーでフォーム送信される', async () => {
      const onSubmit = vi.fn()
      render(<NameFormPresentation {...defaultProps} onSubmit={onSubmit} />)

      const input = screen.getByRole('textbox', { name: /ニックネーム/i })
      await userEvent.type(input, '{enter}')

      expect(onSubmit).toHaveBeenCalledTimes(1)
    })
  })

  describe('エラーメッセージ表示（props経由）', () => {
    it('error propが渡された時にエラーメッセージが表示される', () => {
      render(
        <NameFormPresentation
          {...defaultProps}
          error="ニックネームを入力してください"
        />
      )

      expect(screen.getByText('ニックネームを入力してください')).toBeInTheDocument()
    })

    it('error propが渡された時にエラースタイルが適用される', () => {
      render(
        <NameFormPresentation
          {...defaultProps}
          error="エラーメッセージ"
        />
      )

      const input = screen.getByRole('textbox', { name: /ニックネーム/i })
      // エラー時はaria-invalidがtrueになる
      expect(input).toHaveAttribute('aria-invalid', 'true')
    })

    it('error propがundefinedの時はエラーメッセージが表示されない', () => {
      render(<NameFormPresentation {...defaultProps} />)

      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })

    it('error propが空文字の時はエラーメッセージが表示されない', () => {
      render(<NameFormPresentation {...defaultProps} error="" />)

      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })
  })

  describe('ローディング状態表示（props経由）', () => {
    it('isLoading=trueの時にボタンが無効になる', () => {
      render(<NameFormPresentation {...defaultProps} isLoading={true} />)

      const button = screen.getByRole('button', { name: /参加する|決定|送信|送信中/i })
      expect(button).toBeDisabled()
    })

    it('isLoading=trueの時にローディングインジケータが表示される', () => {
      render(<NameFormPresentation {...defaultProps} isLoading={true} />)

      // ローディング中はテキストが変わるか、spinnerが表示される
      expect(
        screen.getByRole('button', { name: /送信中|読み込み中/i }) ||
        screen.getByTestId('loading-spinner')
      ).toBeInTheDocument()
    })

    it('isLoading=trueの時に入力フィールドも無効になる', () => {
      render(<NameFormPresentation {...defaultProps} isLoading={true} />)

      const input = screen.getByRole('textbox', { name: /ニックネーム/i })
      expect(input).toBeDisabled()
    })

    it('isLoading=falseの時はボタンが有効である', () => {
      render(<NameFormPresentation {...defaultProps} isLoading={false} />)

      const button = screen.getByRole('button', { name: /参加する|決定|送信/i })
      expect(button).not.toBeDisabled()
    })

    it('isLoading=falseの時は入力フィールドが有効である', () => {
      render(<NameFormPresentation {...defaultProps} isLoading={false} />)

      const input = screen.getByRole('textbox', { name: /ニックネーム/i })
      expect(input).not.toBeDisabled()
    })
  })

  describe('入力サニタイズ - 特殊文字対応', () => {
    it('絵文字を含む値が正しく表示される', () => {
      render(<NameFormPresentation {...defaultProps} value="🎮プレイヤー🎲" />)

      const input = screen.getByRole('textbox', { name: /ニックネーム/i })
      expect(input).toHaveValue('🎮プレイヤー🎲')
    })

    it('絵文字入力時にonChangeが呼ばれる', async () => {
      const onChange = vi.fn()
      render(<NameFormPresentation {...defaultProps} onChange={onChange} />)

      const input = screen.getByRole('textbox', { name: /ニックネーム/i })
      await userEvent.type(input, '🎮')

      expect(onChange).toHaveBeenCalled()
    })

    it('HTMLタグを含む値が正しく表示される', () => {
      render(<NameFormPresentation {...defaultProps} value="<b>太字</b>" />)

      const input = screen.getByRole('textbox', { name: /ニックネーム/i })
      expect(input).toHaveValue('<b>太字</b>')
    })

    it('特殊記号を含む値が正しく表示される', () => {
      render(<NameFormPresentation {...defaultProps} value="User@#$%" />)

      const input = screen.getByRole('textbox', { name: /ニックネーム/i })
      expect(input).toHaveValue('User@#$%')
    })

    it('日本語と英数字の混在した値が正しく表示される', () => {
      render(<NameFormPresentation {...defaultProps} value="プレイヤー123" />)

      const input = screen.getByRole('textbox', { name: /ニックネーム/i })
      expect(input).toHaveValue('プレイヤー123')
    })
  })

  describe('入力サニタイズ - 極端な入力', () => {
    it('長い値でも正しく表示される', () => {
      const longValue = 'あ'.repeat(20)
      render(<NameFormPresentation {...defaultProps} value={longValue} />)

      const input = screen.getByRole('textbox', { name: /ニックネーム/i })
      expect(input).toHaveValue(longValue)
    })

    it('空白を含む値が正しく表示される', () => {
      render(<NameFormPresentation {...defaultProps} value="  前後スペース  " />)

      const input = screen.getByRole('textbox', { name: /ニックネーム/i })
      expect(input).toHaveValue('  前後スペース  ')
    })
  })

  describe('アクセシビリティ', () => {
    it('入力フィールドにラベルが関連付けられている', () => {
      render(<NameFormPresentation {...defaultProps} />)

      const input = screen.getByRole('textbox', { name: /ニックネーム/i })
      expect(input).toBeInTheDocument()
    })

    it('エラー時にaria-describedbyでエラーメッセージと関連付けられる', () => {
      render(
        <NameFormPresentation
          {...defaultProps}
          error="エラーメッセージ"
        />
      )

      const input = screen.getByRole('textbox', { name: /ニックネーム/i })
      const errorId = input.getAttribute('aria-describedby')
      expect(errorId).toBeTruthy()

      const errorElement = document.getElementById(errorId!)
      expect(errorElement).toHaveTextContent('エラーメッセージ')
    })
  })
})
