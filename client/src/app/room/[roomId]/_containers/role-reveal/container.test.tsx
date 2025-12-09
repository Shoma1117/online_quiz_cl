/**
 * RoleRevealContainer テスト
 *
 * 役職表示のContainerコンポーネントテスト
 * TDD: Red Phase - テストを先に書く
 *
 * @see docs/specs/client-tdd/tasks.md - 7.2 RoleReveal
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Server } from 'mock-socket'
import { RoleRevealContainer } from './container'
import { useGameStore } from '@/stores/gameStore'
import { useConnectionStore } from '@/stores/connectionStore'
import { WebSocketProvider } from '@/components/providers/websocket-provider'
import type { ReactNode } from 'react'

const TEST_URL = 'ws://localhost:8080'

describe('RoleRevealContainer', () => {
  let mockServer: Server

  const wrapper = ({ children }: { children: ReactNode }) => (
    <WebSocketProvider url={TEST_URL}>{children}</WebSocketProvider>
  )

  beforeEach(() => {
    // Reset stores
    useGameStore.getState().reset()
    useConnectionStore.getState().reset()

    // Setup mock server
    mockServer = new Server(TEST_URL)
  })

  afterEach(() => {
    mockServer.close()
    vi.clearAllTimers()
    vi.useRealTimers()
  })

  describe('GameStore連携', () => {
    it('GameStoreのroleが表示される（市民）', async () => {
      useGameStore.getState().setRole('CITIZEN')

      render(<RoleRevealContainer />, { wrapper })

      await waitFor(() => {
        expect(screen.getByText('市民')).toBeInTheDocument()
      })
    })

    it('GameStoreのroleが表示される（インサイダー）', async () => {
      useGameStore.getState().setRole('INSIDER')
      useGameStore.getState().setTopic('りんご')

      render(<RoleRevealContainer />, { wrapper })

      await waitFor(() => {
        expect(screen.getByText('インサイダー')).toBeInTheDocument()
      })
    })

    it('GameStoreのtopicが表示される（インサイダーの場合）', async () => {
      useGameStore.getState().setRole('INSIDER')
      useGameStore.getState().setTopic('りんご')

      render(<RoleRevealContainer />, { wrapper })

      await waitFor(() => {
        expect(screen.getByText('りんご')).toBeInTheDocument()
      })
    })

    it('市民の場合、topicは表示されない', async () => {
      useGameStore.getState().setRole('CITIZEN')
      // topicが設定されていても市民には表示されない（WebSocket APIでは市民にはtopicは来ない）

      render(<RoleRevealContainer />, { wrapper })

      await waitFor(() => {
        expect(screen.getByText('市民')).toBeInTheDocument()
      })

      expect(screen.queryByText('お題')).not.toBeInTheDocument()
    })
  })

  describe('確認ボタン', () => {
    it('確認ボタンクリックでphaseがQUESTIONINGに変更される', async () => {
      useGameStore.getState().setRole('CITIZEN')
      useGameStore.getState().setPhase('ROLE_ASSIGNING')

      render(<RoleRevealContainer />, { wrapper })

      const confirmButton = await screen.findByRole('button', {
        name: /確認|OK|了解|わかった/i,
      })
      await userEvent.click(confirmButton)

      await waitFor(() => {
        expect(useGameStore.getState().phase).toBe('QUESTIONING')
      })
    })

    it('インサイダーでも確認ボタンクリックでphaseがQUESTIONINGに変更される', async () => {
      useGameStore.getState().setRole('INSIDER')
      useGameStore.getState().setTopic('バナナ')
      useGameStore.getState().setPhase('ROLE_ASSIGNING')

      render(<RoleRevealContainer />, { wrapper })

      const confirmButton = await screen.findByRole('button', {
        name: /確認|OK|了解|わかった/i,
      })
      await userEvent.click(confirmButton)

      await waitFor(() => {
        expect(useGameStore.getState().phase).toBe('QUESTIONING')
      })
    })
  })
})
