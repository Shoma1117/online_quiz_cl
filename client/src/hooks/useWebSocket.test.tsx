/**
 * useWebSocket フック テスト
 *
 * TDD: Issue #8
 * @see docs/specs/client-tdd/tasks.md - 2.5 useWebSocket フック
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { renderHook, act, waitFor } from '@testing-library/react'
import { Server } from 'mock-socket'
import { WebSocketProvider } from '@/components/providers/websocket-provider'
import { useWebSocket } from './useWebSocket'
import { useConnectionStore } from '@/stores/connectionStore'
import type { ReactNode } from 'react'

const TEST_URL = 'ws://localhost:8080'

describe('useWebSocket', () => {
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

  const wrapper = ({ children }: { children: ReactNode }) => (
    <WebSocketProvider url={TEST_URL}>{children}</WebSocketProvider>
  )

  describe('Provider外での使用', () => {
    it('Provider外で使用するとエラーをスローする', () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

      expect(() => {
        renderHook(() => useWebSocket())
      }).toThrow('useWebSocket must be used within a WebSocketProvider')

      consoleSpy.mockRestore()
    })
  })

  describe('renderHookセットアップ', () => {
    it('Provider内で正しくフックが使用できる', () => {
      const { result } = renderHook(() => useWebSocket(), { wrapper })

      expect(result.current).toBeDefined()
      expect(typeof result.current.connect).toBe('function')
      expect(typeof result.current.disconnect).toBe('function')
      expect(typeof result.current.send).toBe('function')
      expect(typeof result.current.isConnected).toBe('boolean')
    })
  })

  describe('初期化時に接続開始テスト', () => {
    it('connect()呼び出しでconnectingステータスになる', async () => {
      const { result } = renderHook(() => useWebSocket(), { wrapper })

      act(() => {
        result.current.connect()
      })

      expect(useConnectionStore.getState().status).toBe('connecting')
    })

    it('接続成功でconnectedステータスになる', async () => {
      const { result } = renderHook(() => useWebSocket(), { wrapper })

      act(() => {
        result.current.connect()
      })

      await waitFor(() => {
        expect(useConnectionStore.getState().status).toBe('connected')
      })
    })
  })

  describe('isConnected状態テスト', () => {
    it('初期状態でisConnectedはfalse', () => {
      const { result } = renderHook(() => useWebSocket(), { wrapper })

      expect(result.current.isConnected).toBe(false)
    })

    it('接続後isConnectedがtrueになる', async () => {
      const { result } = renderHook(() => useWebSocket(), { wrapper })

      act(() => {
        result.current.connect()
      })

      await waitFor(() => {
        expect(result.current.isConnected).toBe(true)
      })
    })

    it('切断後isConnectedがfalseになる', async () => {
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

  describe('send()関数テスト', () => {
    it('接続後にメッセージを送信できる', async () => {
      const serverReceived = vi.fn()

      mockServer.on('connection', (socket) => {
        socket.on('message', (data) => {
          serverReceived(JSON.parse(data as string))
        })
      })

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

  describe('disconnect()関数テスト', () => {
    it('disconnect()でdisconnectedステータスになる', async () => {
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
  })

  describe('コンポーネントアンマウント時の切断テスト', () => {
    it('アンマウント時に接続が切断される', async () => {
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
