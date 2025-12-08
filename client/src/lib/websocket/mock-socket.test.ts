import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { Server, WebSocket as MockWebSocket } from 'mock-socket'

describe('mock-socket verification', () => {
  let mockServer: Server

  beforeEach(() => {
    mockServer = new Server('ws://localhost:8080')
  })

  afterEach(() => {
    mockServer.close()
  })

  it('should establish connection between client and mock server', async () => {
    const onOpen = vi.fn()

    const client = new MockWebSocket('ws://localhost:8080')
    client.onopen = onOpen

    await vi.waitFor(() => {
      expect(onOpen).toHaveBeenCalled()
    })

    client.close()
  })

  it('should send and receive messages', async () => {
    const clientMessage = vi.fn()
    const serverMessage = vi.fn()

    // Server receives message
    mockServer.on('connection', (socket) => {
      socket.on('message', (data) => {
        serverMessage(data)
        socket.send(JSON.stringify({ type: 'RESPONSE', payload: 'ok' }))
      })
    })

    // Client setup
    const client = new MockWebSocket('ws://localhost:8080')

    client.onmessage = (event) => {
      clientMessage(event.data)
    }

    await vi.waitFor(() => {
      expect(client.readyState).toBe(MockWebSocket.OPEN)
    })

    // Send message from client
    client.send(JSON.stringify({ type: 'SET_NAME', nickName: 'TestUser' }))

    await vi.waitFor(() => {
      expect(serverMessage).toHaveBeenCalledWith(
        JSON.stringify({ type: 'SET_NAME', nickName: 'TestUser' })
      )
      expect(clientMessage).toHaveBeenCalledWith(
        JSON.stringify({ type: 'RESPONSE', payload: 'ok' })
      )
    })

    client.close()
  })

  it('should handle server-initiated messages', async () => {
    const clientMessage = vi.fn()

    mockServer.on('connection', (socket) => {
      // Broadcast message after connection
      socket.send(JSON.stringify({ type: 'ROOM_LIST', rooms: [] }))
    })

    const client = new MockWebSocket('ws://localhost:8080')
    client.onmessage = (event) => {
      clientMessage(event.data)
    }

    await vi.waitFor(() => {
      expect(clientMessage).toHaveBeenCalledWith(
        JSON.stringify({ type: 'ROOM_LIST', rooms: [] })
      )
    })

    client.close()
  })

  it('should handle connection close', async () => {
    const onClose = vi.fn()

    const client = new MockWebSocket('ws://localhost:8080')
    client.onclose = onClose

    await vi.waitFor(() => {
      expect(client.readyState).toBe(MockWebSocket.OPEN)
    })

    client.close()

    await vi.waitFor(() => {
      expect(onClose).toHaveBeenCalled()
      expect(client.readyState).toBe(MockWebSocket.CLOSED)
    })
  })
})
