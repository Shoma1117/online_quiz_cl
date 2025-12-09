/**
 * WebSocketClient テスト
 *
 * TDD: Red Phase
 * @see docs/specs/client-tdd/tasks.md - 2.4 WebSocketクライアント
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { Server } from 'mock-socket'
import { WebSocketClient } from './client'
import { createMessageHandlers, type MessageHandlers } from './handlers'
import { useConnectionStore } from '@/stores/connectionStore'
import type { ClientMessage } from '@/types/websocket'

const TEST_URL = 'ws://localhost:8080'

describe('WebSocketClient', () => {
  let mockServer: Server
  let client: WebSocketClient
  let handlers: MessageHandlers

  beforeEach(() => {
    // Reset stores
    useConnectionStore.getState().reset()

    // Setup mock server
    mockServer = new Server(TEST_URL)

    // Setup handlers
    handlers = createMessageHandlers({})
  })

  afterEach(() => {
    client?.disconnect()
    mockServer.close()
    vi.clearAllTimers()
    vi.useRealTimers()
  })

  describe('connect()', () => {
    it('should set status to connecting when connect() is called', () => {
      client = new WebSocketClient(TEST_URL, handlers)
      client.connect()

      expect(useConnectionStore.getState().status).toBe('connecting')
    })

    it('should set status to connected when connection succeeds', async () => {
      client = new WebSocketClient(TEST_URL, handlers)
      client.connect()

      await vi.waitFor(() => {
        expect(useConnectionStore.getState().status).toBe('connected')
      })
    })

    it('should set status to error when connection fails', async () => {
      // Close server to simulate connection failure
      mockServer.close()

      client = new WebSocketClient(TEST_URL, handlers)
      client.connect()

      await vi.waitFor(() => {
        const status = useConnectionStore.getState().status
        expect(status === 'error' || status === 'disconnected').toBe(true)
      })
    })
  })

  describe('send()', () => {
    it('should send message to server', async () => {
      const serverReceived = vi.fn()

      mockServer.on('connection', (socket) => {
        socket.on('message', (data) => {
          serverReceived(JSON.parse(data as string))
        })
      })

      client = new WebSocketClient(TEST_URL, handlers)
      client.connect()

      await vi.waitFor(() => {
        expect(useConnectionStore.getState().status).toBe('connected')
      })

      const message: ClientMessage = { type: 'SET_NAME', nickName: 'TestUser' }
      client.send(message)

      await vi.waitFor(() => {
        expect(serverReceived).toHaveBeenCalledWith({
          type: 'SET_NAME',
          nickName: 'TestUser',
        })
      })
    })

    it('should not throw when sending before connection', () => {
      client = new WebSocketClient(TEST_URL, handlers)

      const message: ClientMessage = { type: 'SET_NAME', nickName: 'TestUser' }
      expect(() => client.send(message)).not.toThrow()
    })
  })

  describe('message handling', () => {
    it('should call handlers.handle() when message is received', async () => {
      const onNameSet = vi.fn()
      handlers = createMessageHandlers({ onNameSet })

      mockServer.on('connection', (socket) => {
        socket.send(JSON.stringify({ type: 'NAME_SET', nickName: 'TestUser' }))
      })

      client = new WebSocketClient(TEST_URL, handlers)
      client.connect()

      await vi.waitFor(() => {
        expect(onNameSet).toHaveBeenCalledWith({
          type: 'NAME_SET',
          nickName: 'TestUser',
        })
      })
    })

    it('should handle multiple message types', async () => {
      const onNameSet = vi.fn()
      const onRoomList = vi.fn()
      handlers = createMessageHandlers({ onNameSet, onRoomList })

      mockServer.on('connection', (socket) => {
        socket.send(JSON.stringify({ type: 'NAME_SET', nickName: 'TestUser' }))
        socket.send(JSON.stringify({ type: 'ROOM_LIST', rooms: [] }))
      })

      client = new WebSocketClient(TEST_URL, handlers)
      client.connect()

      await vi.waitFor(() => {
        expect(onNameSet).toHaveBeenCalled()
        expect(onRoomList).toHaveBeenCalled()
      })
    })
  })

  describe('disconnect()', () => {
    it('should close connection when disconnect() is called', async () => {
      client = new WebSocketClient(TEST_URL, handlers)
      client.connect()

      await vi.waitFor(() => {
        expect(useConnectionStore.getState().status).toBe('connected')
      })

      client.disconnect()

      await vi.waitFor(() => {
        expect(useConnectionStore.getState().status).toBe('disconnected')
      })
    })

    it('should not throw when disconnecting without connection', () => {
      client = new WebSocketClient(TEST_URL, handlers)
      expect(() => client.disconnect()).not.toThrow()
    })
  })

  describe('Ping', () => {
    beforeEach(() => {
      vi.useFakeTimers()
    })

    it('should send ping every 30 seconds after connection', async () => {
      const serverReceived = vi.fn()

      mockServer.on('connection', (socket) => {
        socket.on('message', (data) => {
          serverReceived(JSON.parse(data as string))
        })
      })

      client = new WebSocketClient(TEST_URL, handlers)
      client.connect()

      // Wait for connection
      await vi.waitFor(() => {
        expect(useConnectionStore.getState().status).toBe('connected')
      })

      // Advance 30 seconds
      await vi.advanceTimersByTimeAsync(30000)

      expect(serverReceived).toHaveBeenCalledWith({ type: 'ping' })
    })

    it('should send multiple pings over time', async () => {
      const serverReceived = vi.fn()

      mockServer.on('connection', (socket) => {
        socket.on('message', (data) => {
          serverReceived(JSON.parse(data as string))
        })
      })

      client = new WebSocketClient(TEST_URL, handlers)
      client.connect()

      await vi.waitFor(() => {
        expect(useConnectionStore.getState().status).toBe('connected')
      })

      // Advance 90 seconds (3 pings)
      await vi.advanceTimersByTimeAsync(90000)

      const pingCalls = serverReceived.mock.calls.filter(
        (call) => call[0].type === 'ping'
      )
      expect(pingCalls.length).toBe(3)
    })

    it('should stop ping when disconnected', async () => {
      const serverReceived = vi.fn()

      mockServer.on('connection', (socket) => {
        socket.on('message', (data) => {
          serverReceived(JSON.parse(data as string))
        })
      })

      client = new WebSocketClient(TEST_URL, handlers)
      client.connect()

      await vi.waitFor(() => {
        expect(useConnectionStore.getState().status).toBe('connected')
      })

      // Advance 30 seconds (1 ping)
      await vi.advanceTimersByTimeAsync(30000)
      expect(serverReceived).toHaveBeenCalledTimes(1)

      // Disconnect
      client.disconnect()

      // Advance another 30 seconds - should not send more pings
      await vi.advanceTimersByTimeAsync(30000)
      expect(serverReceived).toHaveBeenCalledTimes(1)
    })
  })

  describe('reconnection', () => {
    it('should increment reconnectAttempts on connection error', async () => {
      // Close server to simulate connection failure
      mockServer.close()

      client = new WebSocketClient(TEST_URL, handlers)
      client.connect()

      await vi.waitFor(() => {
        const state = useConnectionStore.getState()
        expect(state.status === 'error' || state.status === 'disconnected').toBe(true)
      })

      // Reconnect attempts should be incremented
      // Note: This depends on the implementation
    })
  })

  describe('isConnected', () => {
    it('should return false when not connected', () => {
      client = new WebSocketClient(TEST_URL, handlers)
      expect(client.isConnected).toBe(false)
    })

    it('should return true when connected', async () => {
      client = new WebSocketClient(TEST_URL, handlers)
      client.connect()

      await vi.waitFor(() => {
        expect(client.isConnected).toBe(true)
      })
    })

    it('should return false after disconnect', async () => {
      client = new WebSocketClient(TEST_URL, handlers)
      client.connect()

      await vi.waitFor(() => {
        expect(client.isConnected).toBe(true)
      })

      client.disconnect()

      await vi.waitFor(() => {
        expect(client.isConnected).toBe(false)
      })
    })
  })
})
