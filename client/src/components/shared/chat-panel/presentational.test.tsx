/**
 * ChatPanelPresentation テスト
 *
 * チャットパネルのPresentationalコンポーネントテスト
 * TDD: Red Phase - テストを先に書く
 *
 * @see docs/specs/client-tdd/tasks.md - 5.2 ChatPanelコンポーネント
 */
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ChatPanelPresentation } from './presentational'
import type { PlayerChatMessage } from '@/stores/chatStore'

describe('ChatPanelPresentation', () => {
  const defaultProps = {
    messages: [] as PlayerChatMessage[],
    currentUserNickName: null as string | null,
    isLoading: false,
    onSend: vi.fn(),
  }

  const mockMessages: PlayerChatMessage[] = [
    {
      id: '1',
      nickName: 'Alice',
      message: 'こんにちは！',
      timestamp: Date.now() - 60000,
    },
    {
      id: '2',
      nickName: 'Bob',
      message: 'こんにちは、Aliceさん',
      timestamp: Date.now() - 30000,
    },
    {
      id: '3',
      nickName: 'Alice',
      message: 'ゲーム始めましょう',
      timestamp: Date.now(),
    },
  ]

  describe('メッセージ一覧表示', () => {
    it('メッセージ一覧が表示される', () => {
      render(
        <ChatPanelPresentation {...defaultProps} messages={mockMessages} />
      )

      expect(screen.getByText('こんにちは！')).toBeInTheDocument()
      expect(screen.getByText('こんにちは、Aliceさん')).toBeInTheDocument()
      expect(screen.getByText('ゲーム始めましょう')).toBeInTheDocument()
    })

    it('メッセージの送信者名が表示される', () => {
      render(
        <ChatPanelPresentation {...defaultProps} messages={mockMessages} />
      )

      expect(screen.getAllByText('Alice').length).toBeGreaterThanOrEqual(1)
      expect(screen.getByText('Bob')).toBeInTheDocument()
    })

    it('メッセージリストがスクロール可能である', () => {
      render(
        <ChatPanelPresentation {...defaultProps} messages={mockMessages} />
      )

      const messageList = screen.getByRole('log')
      expect(messageList).toBeInTheDocument()
    })
  })

  describe('空メッセージ一覧表示', () => {
    it('メッセージがない場合は空の状態が表示される', () => {
      render(<ChatPanelPresentation {...defaultProps} messages={[]} />)

      // メッセージリストは存在するが、メッセージ要素がない
      const messageList = screen.getByRole('log')
      expect(messageList).toBeInTheDocument()
    })

    it('メッセージがない場合でもフォームは表示される', () => {
      render(<ChatPanelPresentation {...defaultProps} messages={[]} />)

      const input = screen.getByRole('textbox')
      expect(input).toBeInTheDocument()
    })
  })

  describe('入力フォーム表示', () => {
    it('メッセージ入力フィールドが表示される', () => {
      render(<ChatPanelPresentation {...defaultProps} />)

      const input = screen.getByRole('textbox')
      expect(input).toBeInTheDocument()
    })

    it('送信ボタンが表示される', () => {
      render(<ChatPanelPresentation {...defaultProps} />)

      const button = screen.getByRole('button', { name: /送信/i })
      expect(button).toBeInTheDocument()
    })

    it('入力フィールドにプレースホルダーが表示される', () => {
      render(<ChatPanelPresentation {...defaultProps} />)

      const input = screen.getByPlaceholderText(/メッセージを入力/i)
      expect(input).toBeInTheDocument()
    })
  })

  describe('自分のメッセージスタイル区別', () => {
    it('自分のメッセージには特別なスタイルが適用される', () => {
      render(
        <ChatPanelPresentation
          {...defaultProps}
          messages={mockMessages}
          currentUserNickName="Alice"
        />
      )

      // 自分のメッセージには data-own="true" が付与される
      const ownMessages = screen.getAllByTestId('chat-message').filter(
        (el) => el.getAttribute('data-own') === 'true'
      )
      expect(ownMessages.length).toBe(2) // AliceのメッセージはID 1と3
    })

    it('他者のメッセージには通常のスタイルが適用される', () => {
      render(
        <ChatPanelPresentation
          {...defaultProps}
          messages={mockMessages}
          currentUserNickName="Alice"
        />
      )

      // 他者のメッセージには data-own="false" が付与される
      const otherMessages = screen.getAllByTestId('chat-message').filter(
        (el) => el.getAttribute('data-own') === 'false'
      )
      expect(otherMessages.length).toBe(1) // BobのメッセージはID 2
    })

    it('currentUserNickNameがnullの場合、全てのメッセージが他者扱いになる', () => {
      render(
        <ChatPanelPresentation
          {...defaultProps}
          messages={mockMessages}
          currentUserNickName={null}
        />
      )

      const ownMessages = screen.getAllByTestId('chat-message').filter(
        (el) => el.getAttribute('data-own') === 'true'
      )
      expect(ownMessages.length).toBe(0)
    })
  })

  describe('onSend コールバック呼び出し', () => {
    it('送信ボタンクリック時にonSendが呼ばれる', async () => {
      const onSend = vi.fn()
      render(<ChatPanelPresentation {...defaultProps} onSend={onSend} />)

      const input = screen.getByRole('textbox')
      await userEvent.type(input, 'テストメッセージ')

      const button = screen.getByRole('button', { name: /送信/i })
      await userEvent.click(button)

      expect(onSend).toHaveBeenCalledWith('テストメッセージ')
    })

    it('Enterキーでフォーム送信される', async () => {
      const onSend = vi.fn()
      render(<ChatPanelPresentation {...defaultProps} onSend={onSend} />)

      const input = screen.getByRole('textbox')
      await userEvent.type(input, 'テストメッセージ{enter}')

      expect(onSend).toHaveBeenCalledWith('テストメッセージ')
    })

    it('送信後に入力フィールドがクリアされる', async () => {
      const onSend = vi.fn()
      render(<ChatPanelPresentation {...defaultProps} onSend={onSend} />)

      const input = screen.getByRole('textbox')
      await userEvent.type(input, 'テストメッセージ')
      await userEvent.click(screen.getByRole('button', { name: /送信/i }))

      expect(input).toHaveValue('')
    })
  })

  describe('空メッセージ送信不可', () => {
    it('空メッセージではonSendが呼ばれない', async () => {
      const onSend = vi.fn()
      render(<ChatPanelPresentation {...defaultProps} onSend={onSend} />)

      const button = screen.getByRole('button', { name: /送信/i })
      await userEvent.click(button)

      expect(onSend).not.toHaveBeenCalled()
    })

    it('空白のみのメッセージではonSendが呼ばれない', async () => {
      const onSend = vi.fn()
      render(<ChatPanelPresentation {...defaultProps} onSend={onSend} />)

      const input = screen.getByRole('textbox')
      await userEvent.type(input, '   ')

      const button = screen.getByRole('button', { name: /送信/i })
      await userEvent.click(button)

      expect(onSend).not.toHaveBeenCalled()
    })

    it('入力が空の場合、送信ボタンが無効になる', () => {
      render(<ChatPanelPresentation {...defaultProps} />)

      const button = screen.getByRole('button', { name: /送信/i })
      expect(button).toBeDisabled()
    })
  })

  describe('ローディング状態', () => {
    it('isLoading=trueの時、送信ボタンが無効になる', () => {
      render(<ChatPanelPresentation {...defaultProps} isLoading={true} />)

      const button = screen.getByRole('button', { name: /送信/i })
      expect(button).toBeDisabled()
    })

    it('isLoading=trueの時、入力フィールドが無効になる', () => {
      render(<ChatPanelPresentation {...defaultProps} isLoading={true} />)

      const input = screen.getByRole('textbox')
      expect(input).toBeDisabled()
    })
  })

  describe('アクセシビリティ', () => {
    it('メッセージリストにrole="log"が設定されている', () => {
      render(<ChatPanelPresentation {...defaultProps} messages={mockMessages} />)

      const log = screen.getByRole('log')
      expect(log).toBeInTheDocument()
    })

    it('メッセージリストにaria-live="polite"が設定されている', () => {
      render(<ChatPanelPresentation {...defaultProps} messages={mockMessages} />)

      const log = screen.getByRole('log')
      expect(log).toHaveAttribute('aria-live', 'polite')
    })

    it('フォームにaria-labelが設定されている', () => {
      render(<ChatPanelPresentation {...defaultProps} />)

      const form = screen.getByRole('form')
      expect(form).toHaveAttribute('aria-label')
    })
  })
})
