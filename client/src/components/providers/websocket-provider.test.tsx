/**
 * WebSocketProvider テスト
 *
 * TDD: Red Phase
 * @see docs/specs/client-tdd/tasks.md - 2.6 WebSocketProvider
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { renderHook, act, waitFor } from '@testing-library/react'
import { render, screen } from '@testing-library/react'
import { Server } from 'mock-socket'
import { WebSocketProvider, useWebSocket } from './websocket-provider'
import { useConnectionStore } from '@/stores/connectionStore'
import type { ReactNode } from 'react'

const TEST_URL = 'ws://localhost:8080'

describe('WebSocketProvider', () => {
  let mockServer: Server

  beforeEach(() => {
    // Reset stores
    useConnectionStore.getState().reset()

    // Setup mock server
    mockServer = new Server(TEST_URL)
  })

  afterEach(() => {
    mockServer.close()
    vi.clearAllTimers()
    vi.useRealTimers()
  })

  describe('useWebSocket hook', () => {
    it('should throw error when used outside of Provider', () => {
      // Suppress console.error for this test
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

      expect(() => {
        renderHook(() => useWebSocket())
      }).toThrow('useWebSocket must be used within a WebSocketProvider')

      consoleSpy.mockRestore()
    })

    it('should return context value when used inside Provider', () => {
      const wrapper = ({ children }: { children: ReactNode }) => (
        <WebSocketProvider url={TEST_URL}>{children}</WebSocketProvider>
      )

      const { result } = renderHook(() => useWebSocket(), { wrapper })

      expect(result.current).toBeDefined()
      expect(typeof result.current.connect).toBe('function')
      expect(typeof result.current.disconnect).toBe('function')
      expect(typeof result.current.send).toBe('function')
      expect(typeof result.current.isConnected).toBe('boolean')
    })
  })

  describe('Context values', () => {
    it('should provide connect function', () => {
      const wrapper = ({ children }: { children: ReactNode }) => (
        <WebSocketProvider url={TEST_URL}>{children}</WebSocketProvider>
      )

      const { result } = renderHook(() => useWebSocket(), { wrapper })

      expect(result.current.connect).toBeDefined()
      expect(typeof result.current.connect).toBe('function')
    })

    it('should provide disconnect function', () => {
      const wrapper = ({ children }: { children: ReactNode }) => (
        <WebSocketProvider url={TEST_URL}>{children}</WebSocketProvider>
      )

      const { result } = renderHook(() => useWebSocket(), { wrapper })

      expect(result.current.disconnect).toBeDefined()
      expect(typeof result.current.disconnect).toBe('function')
    })

    it('should provide send function', () => {
      const wrapper = ({ children }: { children: ReactNode }) => (
        <WebSocketProvider url={TEST_URL}>{children}</WebSocketProvider>
      )

      const { result } = renderHook(() => useWebSocket(), { wrapper })

      expect(result.current.send).toBeDefined()
      expect(typeof result.current.send).toBe('function')
    })

    it('should provide isConnected status', () => {
      const wrapper = ({ children }: { children: ReactNode }) => (
        <WebSocketProvider url={TEST_URL}>{children}</WebSocketProvider>
      )

      const { result } = renderHook(() => useWebSocket(), { wrapper })

      expect(typeof result.current.isConnected).toBe('boolean')
      expect(result.current.isConnected).toBe(false) // Initially disconnected
    })
  })

  describe('Connection state propagation', () => {
    it('should update connectionStore status to connecting when connect() is called', async () => {
      const wrapper = ({ children }: { children: ReactNode }) => (
        <WebSocketProvider url={TEST_URL}>{children}</WebSocketProvider>
      )

      const { result } = renderHook(() => useWebSocket(), { wrapper })

      act(() => {
        result.current.connect()
      })

      expect(useConnectionStore.getState().status).toBe('connecting')
    })

    it('should update connectionStore status to connected when connection succeeds', async () => {
      const wrapper = ({ children }: { children: ReactNode }) => (
        <WebSocketProvider url={TEST_URL}>{children}</WebSocketProvider>
      )

      const { result } = renderHook(() => useWebSocket(), { wrapper })

      act(() => {
        result.current.connect()
      })

      await waitFor(() => {
        expect(useConnectionStore.getState().status).toBe('connected')
      })
    })

    it('should update isConnected to true when connected', async () => {
      const wrapper = ({ children }: { children: ReactNode }) => (
        <WebSocketProvider url={TEST_URL}>{children}</WebSocketProvider>
      )

      const { result } = renderHook(() => useWebSocket(), { wrapper })

      act(() => {
        result.current.connect()
      })

      await waitFor(() => {
        expect(result.current.isConnected).toBe(true)
      })
    })

    it('should update connectionStore status to disconnected when disconnect() is called', async () => {
      const wrapper = ({ children }: { children: ReactNode }) => (
        <WebSocketProvider url={TEST_URL}>{children}</WebSocketProvider>
      )

      const { result } = renderHook(() => useWebSocket(), { wrapper })

      act(() => {
        result.current.connect()
      })

      await waitFor(() => {
        expect(useConnectionStore.getState().status).toBe('connected')
      })

      act(() => {
        result.current.disconnect()
      })

      await waitFor(() => {
        expect(useConnectionStore.getState().status).toBe('disconnected')
      })
    })

    it('should update isConnected to false when disconnected', async () => {
      const wrapper = ({ children }: { children: ReactNode }) => (
        <WebSocketProvider url={TEST_URL}>{children}</WebSocketProvider>
      )

      const { result } = renderHook(() => useWebSocket(), { wrapper })

      act(() => {
        result.current.connect()
      })

      await waitFor(() => {
        expect(result.current.isConnected).toBe(true)
      })

      act(() => {
        result.current.disconnect()
      })

      await waitFor(() => {
        expect(result.current.isConnected).toBe(false)
      })
    })
  })

  describe('Child components', () => {
    it('should render children correctly', () => {
      render(
        <WebSocketProvider url={TEST_URL}>
          <div data-testid="child">Child Component</div>
        </WebSocketProvider>
      )

      expect(screen.getByTestId('child')).toBeInTheDocument()
      expect(screen.getByText('Child Component')).toBeInTheDocument()
    })

    it('should provide context to nested children', () => {
      function ChildComponent() {
        const { isConnected } = useWebSocket()
        return <div data-testid="status">{isConnected ? 'connected' : 'disconnected'}</div>
      }

      render(
        <WebSocketProvider url={TEST_URL}>
          <div>
            <ChildComponent />
          </div>
        </WebSocketProvider>
      )

      expect(screen.getByTestId('status')).toHaveTextContent('disconnected')
    })
  })

  describe('Message sending', () => {
    it('should send messages to server via send()', async () => {
      const serverReceived = vi.fn()

      mockServer.on('connection', (socket) => {
        socket.on('message', (data) => {
          serverReceived(JSON.parse(data as string))
        })
      })

      const wrapper = ({ children }: { children: ReactNode }) => (
        <WebSocketProvider url={TEST_URL}>{children}</WebSocketProvider>
      )

      const { result } = renderHook(() => useWebSocket(), { wrapper })

      act(() => {
        result.current.connect()
      })

      await waitFor(() => {
        expect(result.current.isConnected).toBe(true)
      })

      act(() => {
        result.current.send({ type: 'SET_NAME', nickName: 'TestUser' })
      })

      await waitFor(() => {
        expect(serverReceived).toHaveBeenCalledWith({
          type: 'SET_NAME',
          nickName: 'TestUser',
        })
      })
    })
  })

  describe('Cleanup', () => {
    it('should disconnect when unmounted', async () => {
      const wrapper = ({ children }: { children: ReactNode }) => (
        <WebSocketProvider url={TEST_URL}>{children}</WebSocketProvider>
      )

      const { result, unmount } = renderHook(() => useWebSocket(), { wrapper })

      act(() => {
        result.current.connect()
      })

      await waitFor(() => {
        expect(useConnectionStore.getState().status).toBe('connected')
      })

      unmount()

      await waitFor(() => {
        expect(useConnectionStore.getState().status).toBe('disconnected')
      })
    })
  })
})
