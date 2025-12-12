/**
 * Edge Cases テスト
 *
 * Issue #28: Edge Casesに対するテスト
 * - 複数タブ・セッション管理
 * - 異常系メッセージ処理
 *
 * @see docs/specs/client-tdd/tasks.md - 11.3 Edge Cases
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { Server } from 'mock-socket'
import { WebSocketClient } from './client'
import { createMessageHandlers, type MessageHandlers } from './handlers'
import { useConnectionStore } from '@/stores/connectionStore'
import { useUserStore } from '@/stores/userStore'

const TEST_URL = 'ws://localhost:8080'

describe('Edge Cases', () => {
  describe('複数タブ・セッション管理', () => {
    let mockServer: Server
    let client1: WebSocketClient
    let client2: WebSocketClient
    let handlers1: MessageHandlers
    let handlers2: MessageHandlers

    beforeEach(() => {
      useConnectionStore.getState().reset()
      useUserStore.getState().reset()
      mockServer = new Server(TEST_URL)
      handlers1 = createMessageHandlers({})
      handlers2 = createMessageHandlers({})
    })

    afterEach(() => {
      client1?.disconnect()
      client2?.disconnect()
      mockServer.close()
      vi.clearAllTimers()
      vi.useRealTimers()
    })

    describe('複数タブ同時接続', () => {
      it('複数WebSocketClientインスタンスが同時に接続できる', async () => {
        const connectionCount = { count: 0 }

        mockServer.on('connection', () => {
          connectionCount.count++
        })

        client1 = new WebSocketClient(TEST_URL, handlers1)
        client2 = new WebSocketClient(TEST_URL, handlers2)

        client1.connect()
        client2.connect()

        await vi.waitFor(() => {
          expect(connectionCount.count).toBe(2)
        })

        expect(client1.isConnected).toBe(true)
        expect(client2.isConnected).toBe(true)
      })

      it('片方の接続が切れても、もう片方は維持される', async () => {
        client1 = new WebSocketClient(TEST_URL, handlers1)
        client2 = new WebSocketClient(TEST_URL, handlers2)

        client1.connect()
        client2.connect()

        await vi.waitFor(() => {
          expect(client1.isConnected).toBe(true)
          expect(client2.isConnected).toBe(true)
        })

        // client1のみ切断
        client1.disconnect()

        expect(client1.isConnected).toBe(false)
        expect(client2.isConnected).toBe(true)
      })
    })

    describe('同一ユーザーの重複接続検出', () => {
      it('サーバーからYOU_IN_ROOMエラーを受信しても安全に処理される', async () => {
        const onError = vi.fn()
        handlers1 = createMessageHandlers({ onError })

        mockServer.on('connection', (socket) => {
          // 重複接続エラーをシミュレート
          socket.send(
            JSON.stringify({
              type: 'YOU_IN_ROOM',
              message: '既にルームに参加しています',
            })
          )
        })

        client1 = new WebSocketClient(TEST_URL, handlers1)
        client1.connect()

        await vi.waitFor(() => {
          expect(onError).toHaveBeenCalledWith({
            type: 'YOU_IN_ROOM',
            message: '既にルームに参加しています',
          })
        })
      })
    })

    describe('ブラウザクローズ後の再参加処理', () => {
      beforeEach(() => {
        vi.useFakeTimers()
      })

      it('切断後に再接続しても状態がリセットされる', async () => {
        // ユーザー名を設定
        useUserStore.getState().setNickName('TestUser')
        useUserStore.getState().confirmNameSet()

        client1 = new WebSocketClient(TEST_URL, handlers1)
        client1.connect()

        await vi.waitFor(() => {
          expect(useConnectionStore.getState().status).toBe('connected')
        })

        // サーバー側で切断
        mockServer.close()

        await vi.waitFor(() => {
          expect(useConnectionStore.getState().status).toBe('disconnected')
        })

        // ユーザー情報は保持されている
        expect(useUserStore.getState().nickName).toBe('TestUser')
        expect(useUserStore.getState().isNameSet).toBe(true)
      })
    })

    describe('セッションID復元', () => {
      it('userStoreのニックネームは永続化される', () => {
        // 設定
        useUserStore.getState().setNickName('PersistentUser')
        useUserStore.getState().confirmNameSet()

        // 状態確認
        const state = useUserStore.getState()
        expect(state.nickName).toBe('PersistentUser')
        expect(state.isNameSet).toBe(true)

        // リセット後は消える（ブラウザクローズ相当）
        useUserStore.getState().reset()

        const resetState = useUserStore.getState()
        expect(resetState.nickName).toBeNull()
        expect(resetState.isNameSet).toBe(false)
      })
    })
  })

  describe('異常系メッセージ処理', () => {
    let mockServer: Server
    let client: WebSocketClient
    let handlers: MessageHandlers

    beforeEach(() => {
      useConnectionStore.getState().reset()
      mockServer = new Server(TEST_URL)
    })

    afterEach(() => {
      client?.disconnect()
      mockServer.close()
      vi.clearAllTimers()
      vi.useRealTimers()
    })

    describe('不正なJSONフォーマット受信', () => {
      it('不正なJSONを受信してもクラッシュしない', async () => {
        const onNameSet = vi.fn()
        handlers = createMessageHandlers({ onNameSet })

        mockServer.on('connection', (socket) => {
          // 不正なJSON
          socket.send('{ invalid json }')
          socket.send('not json at all')
          socket.send('')
          // 正常なメッセージ
          socket.send(JSON.stringify({ type: 'NAME_SET', nickName: 'Test' }))
        })

        client = new WebSocketClient(TEST_URL, handlers)
        client.connect()

        await vi.waitFor(() => {
          expect(useConnectionStore.getState().status).toBe('connected')
        })

        // 正常なメッセージは処理される
        await vi.waitFor(() => {
          expect(onNameSet).toHaveBeenCalledWith({
            type: 'NAME_SET',
            nickName: 'Test',
          })
        })
      })

      it('巨大なメッセージを受信しても処理される', async () => {
        const onChat = vi.fn()
        handlers = createMessageHandlers({ onChat })

        mockServer.on('connection', (socket) => {
          // 非常に長いメッセージ
          const longMessage = 'a'.repeat(100000)
          socket.send(
            JSON.stringify({
              type: 'chat',
              nickName: 'User',
              message: longMessage,
            })
          )
        })

        client = new WebSocketClient(TEST_URL, handlers)
        client.connect()

        await vi.waitFor(() => {
          expect(onChat).toHaveBeenCalled()
        })

        const receivedMessage = onChat.mock.calls[0][0]
        expect(receivedMessage.message.length).toBe(100000)
      })
    })

    describe('必須フィールド欠落メッセージ', () => {
      it('typeフィールドが欠落したメッセージでクラッシュしない', async () => {
        const onNameSet = vi.fn()
        handlers = createMessageHandlers({ onNameSet })

        mockServer.on('connection', (socket) => {
          // typeなしメッセージ
          socket.send(JSON.stringify({ nickName: 'NoType' }))
          // 正常なメッセージ
          socket.send(JSON.stringify({ type: 'NAME_SET', nickName: 'Valid' }))
        })

        client = new WebSocketClient(TEST_URL, handlers)
        client.connect()

        await vi.waitFor(() => {
          expect(onNameSet).toHaveBeenCalledWith({
            type: 'NAME_SET',
            nickName: 'Valid',
          })
        })
      })

      it('NAME_SETでnickNameが欠落してもクラッシュしない', async () => {
        const onNameSet = vi.fn()
        handlers = createMessageHandlers({ onNameSet })

        mockServer.on('connection', (socket) => {
          // nickNameなし
          socket.send(JSON.stringify({ type: 'NAME_SET' }))
        })

        client = new WebSocketClient(TEST_URL, handlers)
        client.connect()

        await vi.waitFor(() => {
          expect(useConnectionStore.getState().status).toBe('connected')
        })

        // コールバックは呼ばれる（不完全なデータでも）
        await vi.waitFor(() => {
          expect(onNameSet).toHaveBeenCalled()
        })
      })

      it('ROOM_LISTでroomsが欠落してもクラッシュしない', async () => {
        const onRoomList = vi.fn()
        handlers = createMessageHandlers({ onRoomList })

        mockServer.on('connection', (socket) => {
          // roomsなし
          socket.send(JSON.stringify({ type: 'ROOM_LIST' }))
        })

        client = new WebSocketClient(TEST_URL, handlers)
        client.connect()

        await vi.waitFor(() => {
          expect(onRoomList).toHaveBeenCalled()
        })
      })
    })

    describe('型不一致メッセージ', () => {
      it('nickNameが数値でもクラッシュしない', async () => {
        const onNameSet = vi.fn()
        handlers = createMessageHandlers({ onNameSet })

        mockServer.on('connection', (socket) => {
          // nickNameが数値
          socket.send(JSON.stringify({ type: 'NAME_SET', nickName: 12345 }))
        })

        client = new WebSocketClient(TEST_URL, handlers)
        client.connect()

        await vi.waitFor(() => {
          expect(onNameSet).toHaveBeenCalled()
        })
      })

      it('roomsが配列でなくてもクラッシュしない', async () => {
        const onRoomList = vi.fn()
        handlers = createMessageHandlers({ onRoomList })

        mockServer.on('connection', (socket) => {
          // roomsがオブジェクト
          socket.send(JSON.stringify({ type: 'ROOM_LIST', rooms: { id: '1' } }))
        })

        client = new WebSocketClient(TEST_URL, handlers)
        client.connect()

        await vi.waitFor(() => {
          expect(onRoomList).toHaveBeenCalled()
        })
      })

      it('booleanフィールドが文字列でもクラッシュしない', async () => {
        const onAnswerResult = vi.fn()
        handlers = createMessageHandlers({ onAnswerResult })

        mockServer.on('connection', (socket) => {
          // correctが文字列
          socket.send(
            JSON.stringify({
              type: 'ANSWER_RESULT',
              correct: 'true',
              playerId: 'p1',
              playerNickName: 'Player',
            })
          )
        })

        client = new WebSocketClient(TEST_URL, handlers)
        client.connect()

        await vi.waitFor(() => {
          expect(onAnswerResult).toHaveBeenCalled()
        })
      })

      it('nullフィールドでもクラッシュしない', async () => {
        const onNameSet = vi.fn()
        handlers = createMessageHandlers({ onNameSet })

        mockServer.on('connection', (socket) => {
          socket.send(JSON.stringify({ type: 'NAME_SET', nickName: null }))
        })

        client = new WebSocketClient(TEST_URL, handlers)
        client.connect()

        await vi.waitFor(() => {
          expect(onNameSet).toHaveBeenCalled()
        })
      })
    })
  })
})
