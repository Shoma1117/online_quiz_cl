/**
 * ChatPanelContainer テスト
 *
 * チャットパネルのContainerコンポーネントテスト
 * TDD: Red Phase - テストを先に書く
 *
 * @see docs/specs/client-tdd/tasks.md - 5.2 ChatPanelコンポーネント
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Server } from 'mock-socket'
import { ChatPanelContainer } from './container'
import { useChatStore } from '@/stores/chatStore'
import { useUserStore } from '@/stores/userStore'
import { useConnectionStore } from '@/stores/connectionStore'
import { WebSocketProvider, useWebSocket } from '@/components/providers/websocket-provider'
import type { ReactNode } from 'react'
import { useEffect } from 'react'

const TEST_URL = 'ws://localhost:8080'

// WebSocket接続を確立するためのラッパーコンポーネント
function WebSocketConnector({ children }: { children: ReactNode }) {
  const { connect } = useWebSocket()

  useEffect(() => {
    connect()
  }, [connect])

  return <>{children}</>
}

describe('ChatPanelContainer', () => {
  let mockServer: Server

  const wrapper = ({ children }: { children: ReactNode }) => (
    <WebSocketProvider url={TEST_URL}>
      <WebSocketConnector>{children}</WebSocketConnector>
    </WebSocketProvider>
  )

  beforeEach(() => {
    // Reset stores
    useChatStore.getState().reset()
    useUserStore.getState().reset()
    useConnectionStore.getState().reset()

    // Setup mock server
    mockServer = new Server(TEST_URL)
  })

  afterEach(() => {
    mockServer.close()
    vi.clearAllTimers()
    vi.useRealTimers()
  })

  describe('ChatStore連携', () => {
    it('ChatStoreのmessagesがPresentationalに渡される', async () => {
      // 事前にChatStoreにメッセージを追加
      useChatStore.getState().addMessage('Alice', 'こんにちは！')

      render(<ChatPanelContainer />, { wrapper })

      // メッセージが表示されることを確認
      await waitFor(() => {
        expect(screen.getByText('こんにちは！')).toBeInTheDocument()
      })
    })

    it('複数のメッセージが正しく表示される', async () => {
      useChatStore.getState().addMessage('Alice', 'メッセージ1')
      useChatStore.getState().addMessage('Bob', 'メッセージ2')

      render(<ChatPanelContainer />, { wrapper })

      await waitFor(() => {
        expect(screen.getByText('メッセージ1')).toBeInTheDocument()
        expect(screen.getByText('メッセージ2')).toBeInTheDocument()
      })
    })
  })

  describe('UserStore連携', () => {
    it('UserStoreのnickNameがcurrentUserNickNameとして渡される', async () => {
      // UserStoreにニックネームを設定
      useUserStore.getState().setNickName('MyUser')

      // ChatStoreに自分と他者のメッセージを追加
      useChatStore.getState().addMessage('MyUser', '私のメッセージ')
      useChatStore.getState().addMessage('Other', '他者のメッセージ')

      render(<ChatPanelContainer />, { wrapper })

      await waitFor(() => {
        // 自分のメッセージにはdata-own="true"が付与される
        const messages = screen.getAllByTestId('chat-message')
        const ownMessage = messages.find(
          (el) => el.getAttribute('data-own') === 'true'
        )
        expect(ownMessage).toBeDefined()
      })
    })

    it('nickNameがnullの場合、全てのメッセージが他者扱いになる', async () => {
      // UserStoreはリセット済み（nickName = null）
      useChatStore.getState().addMessage('Alice', 'テストメッセージ')

      render(<ChatPanelContainer />, { wrapper })

      await waitFor(() => {
        const messages = screen.getAllByTestId('chat-message')
        const ownMessages = messages.filter(
          (el) => el.getAttribute('data-own') === 'true'
        )
        expect(ownMessages.length).toBe(0)
      })
    })
  })

  describe('chatメッセージ送信', () => {
    it('onSendでchatメッセージが送信される', async () => {
      const serverReceived = vi.fn()

      mockServer.on('connection', (socket) => {
        socket.on('message', (data) => {
          serverReceived(JSON.parse(data as string))
        })
      })

      render(<ChatPanelContainer />, { wrapper })

      const input = screen.getByRole('textbox')
      await userEvent.type(input, 'テストメッセージ')

      const button = screen.getByRole('button', { name: /送信/i })
      await userEvent.click(button)

      await waitFor(() => {
        expect(serverReceived).toHaveBeenCalledWith({
          type: 'chat',
          message: 'テストメッセージ',
        })
      })
    })

    it('メッセージ送信後に入力フィールドがクリアされる', async () => {
      mockServer.on('connection', () => {
        // サーバー接続のみ
      })

      render(<ChatPanelContainer />, { wrapper })

      const input = screen.getByRole('textbox')
      await userEvent.type(input, 'テストメッセージ')

      const button = screen.getByRole('button', { name: /送信/i })
      await userEvent.click(button)

      await waitFor(() => {
        expect(input).toHaveValue('')
      })
    })
  })

  describe('ServerChatMessage受信', () => {
    it('chat受信時にChatStoreにメッセージが追加される', async () => {
      mockServer.on('connection', (socket) => {
        // チャットメッセージを送信
        setTimeout(() => {
          socket.send(
            JSON.stringify({
              type: 'chat',
              nickName: 'ServerUser',
              message: 'サーバーからのメッセージ',
            })
          )
        }, 100)
      })

      render(<ChatPanelContainer />, { wrapper })

      await waitFor(
        () => {
          expect(screen.getByText('サーバーからのメッセージ')).toBeInTheDocument()
        },
        { timeout: 3000 }
      )
    })

    it('chat受信時に送信者名が表示される', async () => {
      mockServer.on('connection', (socket) => {
        setTimeout(() => {
          socket.send(
            JSON.stringify({
              type: 'chat',
              nickName: 'TestSender',
              message: 'テストチャット',
            })
          )
        }, 100)
      })

      render(<ChatPanelContainer />, { wrapper })

      await waitFor(
        () => {
          expect(screen.getByText('TestSender')).toBeInTheDocument()
        },
        { timeout: 3000 }
      )
    })

    it('複数のchatメッセージを受信できる', async () => {
      mockServer.on('connection', (socket) => {
        setTimeout(() => {
          socket.send(
            JSON.stringify({
              type: 'chat',
              nickName: 'User1',
              message: '最初のメッセージ',
            })
          )
        }, 100)

        setTimeout(() => {
          socket.send(
            JSON.stringify({
              type: 'chat',
              nickName: 'User2',
              message: '2番目のメッセージ',
            })
          )
        }, 200)
      })

      render(<ChatPanelContainer />, { wrapper })

      await waitFor(
        () => {
          expect(screen.getByText('最初のメッセージ')).toBeInTheDocument()
          expect(screen.getByText('2番目のメッセージ')).toBeInTheDocument()
        },
        { timeout: 3000 }
      )
    })
  })

  describe('Q&Aエリアとの分離', () => {
    it('chatコンポーネントはチャットメッセージのみを表示する', async () => {
      // ChatStore（playerChat）にメッセージを追加
      useChatStore.getState().addMessage('Player', 'プレイヤーチャット')

      render(<ChatPanelContainer />, { wrapper })

      await waitFor(() => {
        expect(screen.getByText('プレイヤーチャット')).toBeInTheDocument()
      })

      // Q&Aメッセージ（別のStore）はこのコンポーネントでは表示されない
      // このテストはChatPanelがchatStoreのみを使用していることを確認
      expect(screen.queryByText(/質問/)).not.toBeInTheDocument()
    })
  })

  /**
   * チャット表示制御テスト (AS-005)
   * ChatPanelContainerはゲームフェーズに依存しない設計
   * ルーム参加後はどのフェーズでもチャット可能
   */
  describe('フェーズ非依存性（ルーム参加後のチャット可能性）', () => {
    it('ChatPanelContainerはGameStoreに依存しない', async () => {
      // ChatPanelContainerのレンダリングはGameStoreの状態に関係なく成功する
      // これはフェーズに関係なくチャットが使える設計を検証
      render(<ChatPanelContainer />, { wrapper })

      // チャットUIが表示されることを確認
      await waitFor(() => {
        expect(screen.getByRole('log', { name: /チャットメッセージ/i })).toBeInTheDocument()
      })
      expect(screen.getByRole('form')).toBeInTheDocument()
    })

    it('WAITINGフェーズ相当でチャット送信可能', async () => {
      const serverReceived = vi.fn()

      mockServer.on('connection', (socket) => {
        socket.on('message', (data) => {
          serverReceived(JSON.parse(data as string))
        })
      })

      render(<ChatPanelContainer />, { wrapper })

      const input = screen.getByRole('textbox')
      await userEvent.type(input, 'WAITINGフェーズのメッセージ')

      const button = screen.getByRole('button', { name: /送信/i })
      await userEvent.click(button)

      await waitFor(() => {
        expect(serverReceived).toHaveBeenCalledWith({
          type: 'chat',
          message: 'WAITINGフェーズのメッセージ',
        })
      })
    })

    it('QUESTIONINGフェーズ相当でチャット送信可能', async () => {
      const serverReceived = vi.fn()

      mockServer.on('connection', (socket) => {
        socket.on('message', (data) => {
          serverReceived(JSON.parse(data as string))
        })
      })

      render(<ChatPanelContainer />, { wrapper })

      const input = screen.getByRole('textbox')
      await userEvent.type(input, 'QUESTIONINGフェーズのメッセージ')

      const button = screen.getByRole('button', { name: /送信/i })
      await userEvent.click(button)

      await waitFor(() => {
        expect(serverReceived).toHaveBeenCalledWith({
          type: 'chat',
          message: 'QUESTIONINGフェーズのメッセージ',
        })
      })
    })

    it('VOTINGフェーズ相当でチャット送信可能', async () => {
      const serverReceived = vi.fn()

      mockServer.on('connection', (socket) => {
        socket.on('message', (data) => {
          serverReceived(JSON.parse(data as string))
        })
      })

      render(<ChatPanelContainer />, { wrapper })

      const input = screen.getByRole('textbox')
      await userEvent.type(input, 'VOTINGフェーズのメッセージ')

      const button = screen.getByRole('button', { name: /送信/i })
      await userEvent.click(button)

      await waitFor(() => {
        expect(serverReceived).toHaveBeenCalledWith({
          type: 'chat',
          message: 'VOTINGフェーズのメッセージ',
        })
      })
    })

    it('RESULTSフェーズ相当でチャット送信可能', async () => {
      const serverReceived = vi.fn()

      mockServer.on('connection', (socket) => {
        socket.on('message', (data) => {
          serverReceived(JSON.parse(data as string))
        })
      })

      render(<ChatPanelContainer />, { wrapper })

      const input = screen.getByRole('textbox')
      await userEvent.type(input, 'RESULTSフェーズのメッセージ')

      const button = screen.getByRole('button', { name: /送信/i })
      await userEvent.click(button)

      await waitFor(() => {
        expect(serverReceived).toHaveBeenCalledWith({
          type: 'chat',
          message: 'RESULTSフェーズのメッセージ',
        })
      })
    })

    it('ルーム参加後にChatPanelが表示される（Containerレンダリング）', async () => {
      // ChatPanelContainerがレンダリングされる = ルーム参加後にチャット表示
      render(<ChatPanelContainer />, { wrapper })

      // チャットUIの全要素が表示されることを確認
      await waitFor(() => {
        // メッセージ表示エリア
        expect(screen.getByRole('log', { name: /チャットメッセージ/i })).toBeInTheDocument()
        // 入力フォーム
        expect(screen.getByRole('textbox')).toBeInTheDocument()
        // 送信ボタン
        expect(screen.getByRole('button', { name: /送信/i })).toBeInTheDocument()
      })
    })
  })
})
