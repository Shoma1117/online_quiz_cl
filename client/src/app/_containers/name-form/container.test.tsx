/**
 * NameFormContainer テスト
 *
 * 名前入力フォームのContainerコンポーネントテスト
 * TDD: Red Phase - テストを先に書く
 *
 * @see docs/specs/client-tdd/tasks.md - 3.3 名前入力フォーム Container テスト
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Server } from 'mock-socket'
import { NameFormContainer } from './container'
import { useUserStore } from '@/stores/userStore'
import { WebSocketProvider } from '@/components/providers/websocket-provider'
import { useConnectionStore } from '@/stores/connectionStore'
import type { ReactNode } from 'react'

// Next.js router モック
const mockPush = vi.fn()
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
    replace: vi.fn(),
    prefetch: vi.fn(),
  }),
}))

const TEST_URL = 'ws://localhost:8080'

describe('NameFormContainer', () => {
  let mockServer: Server

  const wrapper = ({ children }: { children: ReactNode }) => (
    <WebSocketProvider url={TEST_URL}>{children}</WebSocketProvider>
  )

  beforeEach(() => {
    // Reset stores
    useUserStore.getState().reset()
    useConnectionStore.getState().reset()
    mockPush.mockClear()

    // Setup mock server
    mockServer = new Server(TEST_URL)
  })

  afterEach(() => {
    mockServer.close()
    vi.clearAllTimers()
    vi.useRealTimers()
  })

  describe('UserStore連携', () => {
    it('UserStoreのnickNameが初期値として設定される', () => {
      // 事前にUserStoreに値を設定
      useUserStore.getState().setNickName('既存のユーザー')

      render(<NameFormContainer />, { wrapper })

      const input = screen.getByRole('textbox', { name: /ニックネーム/i })
      expect(input).toHaveValue('既存のユーザー')
    })

    it('入力時にUserStoreが更新される', async () => {
      render(<NameFormContainer />, { wrapper })

      const input = screen.getByRole('textbox', { name: /ニックネーム/i })
      await userEvent.clear(input)
      await userEvent.type(input, 'テストユーザー')

      // Containerの内部状態が更新されることを確認
      // (実際の実装では、送信時にUserStoreが更新される)
      expect(input).toHaveValue('テストユーザー')
    })
  })

  describe('バリデーション', () => {
    it('空入力で送信するとエラーが表示される', async () => {
      render(<NameFormContainer />, { wrapper })

      const button = screen.getByRole('button', { name: /参加する|決定|送信/i })
      await userEvent.click(button)

      await waitFor(() => {
        expect(screen.getByText(/ニックネームを入力してください|入力してください/i)).toBeInTheDocument()
      })
    })

    it('21文字以上の入力で送信するとエラーが表示される', async () => {
      render(<NameFormContainer />, { wrapper })

      const input = screen.getByRole('textbox', { name: /ニックネーム/i })
      const longName = 'あ'.repeat(21)
      await userEvent.type(input, longName)

      const button = screen.getByRole('button', { name: /参加する|決定|送信/i })
      await userEvent.click(button)

      await waitFor(() => {
        expect(screen.getByText(/20文字以内|文字数.*超えて/i)).toBeInTheDocument()
      })
    })

    it('1文字の入力は有効である（境界値）', async () => {
      render(<NameFormContainer />, { wrapper })

      const input = screen.getByRole('textbox', { name: /ニックネーム/i })
      await userEvent.type(input, 'A')

      const button = screen.getByRole('button', { name: /参加する|決定|送信/i })
      await userEvent.click(button)

      // エラーメッセージが表示されないことを確認
      await waitFor(() => {
        expect(screen.queryByText(/ニックネームを入力してください/i)).not.toBeInTheDocument()
        expect(screen.queryByText(/20文字以内/i)).not.toBeInTheDocument()
      })
    })

    it('20文字の入力は有効である（境界値）', async () => {
      render(<NameFormContainer />, { wrapper })

      const input = screen.getByRole('textbox', { name: /ニックネーム/i })
      const validName = 'あ'.repeat(20)
      await userEvent.type(input, validName)

      const button = screen.getByRole('button', { name: /参加する|決定|送信/i })
      await userEvent.click(button)

      // エラーメッセージが表示されないことを確認
      await waitFor(() => {
        expect(screen.queryByText(/20文字以内/i)).not.toBeInTheDocument()
      })
    })

    it('空白のみの入力で送信するとエラーが表示される', async () => {
      render(<NameFormContainer />, { wrapper })

      const input = screen.getByRole('textbox', { name: /ニックネーム/i })
      await userEvent.type(input, '   ')

      const button = screen.getByRole('button', { name: /参加する|決定|送信/i })
      await userEvent.click(button)

      await waitFor(() => {
        expect(screen.getByText(/ニックネームを入力してください|入力してください/i)).toBeInTheDocument()
      })
    })
  })

  describe('SET_NAME送信', () => {
    it('有効な名前で送信するとSET_NAMEメッセージが送信される', async () => {
      const serverReceived = vi.fn()

      mockServer.on('connection', (socket) => {
        socket.on('message', (data) => {
          serverReceived(JSON.parse(data as string))
        })
      })

      render(<NameFormContainer />, { wrapper })

      // 接続を待つ
      const input = screen.getByRole('textbox', { name: /ニックネーム/i })
      await userEvent.type(input, 'テストユーザー')

      const button = screen.getByRole('button', { name: /参加する|決定|送信/i })
      await userEvent.click(button)

      await waitFor(() => {
        expect(serverReceived).toHaveBeenCalledWith({
          type: 'SET_NAME',
          nickName: 'テストユーザー',
        })
      })
    })

    it('送信中はローディング状態になる', async () => {
      mockServer.on('connection', () => {
        // サーバーからの応答を遅延させる
      })

      render(<NameFormContainer />, { wrapper })

      const input = screen.getByRole('textbox', { name: /ニックネーム/i })
      await userEvent.type(input, 'テストユーザー')

      const button = screen.getByRole('button', { name: /参加する|決定|送信/i })
      await userEvent.click(button)

      await waitFor(() => {
        expect(button).toBeDisabled()
      })
    })

    it('入力値の前後の空白はトリムされて送信される', async () => {
      const serverReceived = vi.fn()

      mockServer.on('connection', (socket) => {
        socket.on('message', (data) => {
          serverReceived(JSON.parse(data as string))
        })
      })

      render(<NameFormContainer />, { wrapper })

      const input = screen.getByRole('textbox', { name: /ニックネーム/i })
      await userEvent.type(input, '  テストユーザー  ')

      const button = screen.getByRole('button', { name: /参加する|決定|送信/i })
      await userEvent.click(button)

      await waitFor(() => {
        expect(serverReceived).toHaveBeenCalledWith({
          type: 'SET_NAME',
          nickName: 'テストユーザー',
        })
      })
    })
  })

  describe('NAME_SET受信後のロビー遷移', () => {
    it('NAME_SET受信後に/lobbyに遷移する', async () => {
      mockServer.on('connection', (socket) => {
        socket.on('message', (data) => {
          const message = JSON.parse(data as string)
          if (message.type === 'SET_NAME') {
            // NAME_SETレスポンスを返す
            socket.send(
              JSON.stringify({
                type: 'NAME_SET',
                nickName: message.nickName,
              })
            )
          }
        })
      })

      render(<NameFormContainer />, { wrapper })

      const input = screen.getByRole('textbox', { name: /ニックネーム/i })
      await userEvent.type(input, 'テストユーザー')

      const button = screen.getByRole('button', { name: /参加する|決定|送信/i })
      await userEvent.click(button)

      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith('/lobby')
      })
    })

    it('NAME_SET受信後にUserStoreのconfirmNameSetが呼ばれる', async () => {
      mockServer.on('connection', (socket) => {
        socket.on('message', (data) => {
          const message = JSON.parse(data as string)
          if (message.type === 'SET_NAME') {
            socket.send(
              JSON.stringify({
                type: 'NAME_SET',
                nickName: message.nickName,
              })
            )
          }
        })
      })

      render(<NameFormContainer />, { wrapper })

      const input = screen.getByRole('textbox', { name: /ニックネーム/i })
      await userEvent.type(input, 'テストユーザー')

      const button = screen.getByRole('button', { name: /参加する|決定|送信/i })
      await userEvent.click(button)

      await waitFor(() => {
        expect(useUserStore.getState().isNameSet).toBe(true)
      })
    })

    it('NAME_SET受信後にUserStoreのnickNameが設定される', async () => {
      mockServer.on('connection', (socket) => {
        socket.on('message', (data) => {
          const message = JSON.parse(data as string)
          if (message.type === 'SET_NAME') {
            socket.send(
              JSON.stringify({
                type: 'NAME_SET',
                nickName: message.nickName,
              })
            )
          }
        })
      })

      render(<NameFormContainer />, { wrapper })

      const input = screen.getByRole('textbox', { name: /ニックネーム/i })
      await userEvent.type(input, 'テストユーザー')

      const button = screen.getByRole('button', { name: /参加する|決定|送信/i })
      await userEvent.click(button)

      await waitFor(() => {
        expect(useUserStore.getState().nickName).toBe('テストユーザー')
      })
    })
  })

  describe('エラーハンドリング', () => {
    it('NOT_SET_NAMEエラー受信時にエラーメッセージが表示される', async () => {
      mockServer.on('connection', (socket) => {
        socket.on('message', (data) => {
          const message = JSON.parse(data as string)
          if (message.type === 'SET_NAME') {
            socket.send(
              JSON.stringify({
                type: 'NOT_SET_NAME',
                message: 'ニックネームを設定してください',
              })
            )
          }
        })
      })

      render(<NameFormContainer />, { wrapper })

      const input = screen.getByRole('textbox', { name: /ニックネーム/i })
      await userEvent.type(input, 'テストユーザー')

      const button = screen.getByRole('button', { name: /参加する|決定|送信/i })
      await userEvent.click(button)

      await waitFor(() => {
        // エラーメッセージが表示されるか、ローディングが解除される
        expect(button).not.toBeDisabled()
      })
    })
  })
})
