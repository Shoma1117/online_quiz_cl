/**
 * ChatStore テスト
 *
 * プレイヤー間チャットメッセージを管理するZustand storeのテスト
 */
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { useChatStore } from './chatStore'

describe('ChatStore', () => {
  beforeEach(() => {
    // 各テスト前にstoreをリセット
    useChatStore.getState().reset()
    vi.restoreAllMocks()
  })

  describe('初期状態', () => {
    it('初期状態で messages は空配列である', () => {
      const state = useChatStore.getState()

      expect(state.messages).toEqual([])
    })
  })

  describe('addMessage() アクション', () => {
    it('メッセージを追加できる', () => {
      useChatStore.getState().addMessage('ユーザー1', 'こんにちは')

      const { messages } = useChatStore.getState()
      expect(messages).toHaveLength(1)
      expect(messages[0].nickName).toBe('ユーザー1')
      expect(messages[0].message).toBe('こんにちは')
    })

    it('追加したメッセージには id が自動生成される', () => {
      useChatStore.getState().addMessage('ユーザー1', 'テスト')

      const { messages } = useChatStore.getState()
      expect(messages[0].id).toBeDefined()
      expect(typeof messages[0].id).toBe('string')
      expect(messages[0].id.length).toBeGreaterThan(0)
    })

    it('追加したメッセージには timestamp が自動生成される', () => {
      const beforeTime = Date.now()
      useChatStore.getState().addMessage('ユーザー1', 'テスト')
      const afterTime = Date.now()

      const { messages } = useChatStore.getState()
      expect(messages[0].timestamp).toBeGreaterThanOrEqual(beforeTime)
      expect(messages[0].timestamp).toBeLessThanOrEqual(afterTime)
    })

    it('複数のメッセージを追加できる', () => {
      useChatStore.getState().addMessage('ユーザー1', 'メッセージ1')
      useChatStore.getState().addMessage('ユーザー2', 'メッセージ2')
      useChatStore.getState().addMessage('ユーザー3', 'メッセージ3')

      const { messages } = useChatStore.getState()
      expect(messages).toHaveLength(3)
      expect(messages[0].message).toBe('メッセージ1')
      expect(messages[1].message).toBe('メッセージ2')
      expect(messages[2].message).toBe('メッセージ3')
    })

    it('メッセージは追加順に並ぶ（古いものが先頭）', () => {
      useChatStore.getState().addMessage('ユーザー1', '最初')
      useChatStore.getState().addMessage('ユーザー2', '次')
      useChatStore.getState().addMessage('ユーザー3', '最後')

      const { messages } = useChatStore.getState()
      expect(messages[0].message).toBe('最初')
      expect(messages[2].message).toBe('最後')
    })

    it('各メッセージには一意の id が生成される', () => {
      useChatStore.getState().addMessage('ユーザー1', 'メッセージ1')
      useChatStore.getState().addMessage('ユーザー2', 'メッセージ2')

      const { messages } = useChatStore.getState()
      expect(messages[0].id).not.toBe(messages[1].id)
    })
  })

  describe('メッセージ上限テスト（100件）', () => {
    it('100件までメッセージを保持できる', () => {
      for (let i = 0; i < 100; i++) {
        useChatStore.getState().addMessage(`ユーザー${i}`, `メッセージ${i}`)
      }

      const { messages } = useChatStore.getState()
      expect(messages).toHaveLength(100)
    })

    it('101件目を追加すると最古のメッセージが削除される', () => {
      for (let i = 0; i < 100; i++) {
        useChatStore.getState().addMessage(`ユーザー${i}`, `メッセージ${i}`)
      }

      // 101件目を追加
      useChatStore.getState().addMessage('新ユーザー', '新メッセージ')

      const { messages } = useChatStore.getState()
      expect(messages).toHaveLength(100)
      // 最初のメッセージ（メッセージ0）は削除されている
      expect(messages[0].message).toBe('メッセージ1')
      // 最後は新しく追加したメッセージ
      expect(messages[99].message).toBe('新メッセージ')
    })

    it('大量追加後も上限100件を維持する', () => {
      for (let i = 0; i < 150; i++) {
        useChatStore.getState().addMessage(`ユーザー${i}`, `メッセージ${i}`)
      }

      const { messages } = useChatStore.getState()
      expect(messages).toHaveLength(100)
      // 最初の50件が削除され、51番目からのメッセージが残る
      expect(messages[0].message).toBe('メッセージ50')
      expect(messages[99].message).toBe('メッセージ149')
    })
  })

  describe('clearMessages() アクション', () => {
    it('全メッセージを削除できる', () => {
      useChatStore.getState().addMessage('ユーザー1', 'メッセージ1')
      useChatStore.getState().addMessage('ユーザー2', 'メッセージ2')

      useChatStore.getState().clearMessages()

      const { messages } = useChatStore.getState()
      expect(messages).toEqual([])
    })

    it('空の状態でも clearMessages() を呼べる', () => {
      useChatStore.getState().clearMessages()

      const { messages } = useChatStore.getState()
      expect(messages).toEqual([])
    })
  })

  describe('reset() アクション', () => {
    it('reset() で全ての状態が初期化される', () => {
      useChatStore.getState().addMessage('ユーザー1', 'メッセージ1')
      useChatStore.getState().addMessage('ユーザー2', 'メッセージ2')

      useChatStore.getState().reset()

      const { messages } = useChatStore.getState()
      expect(messages).toEqual([])
    })
  })

  describe('状態遷移テスト', () => {
    it('メッセージ追加 → クリア → 再追加の遷移', () => {
      // 初期状態
      expect(useChatStore.getState().messages).toEqual([])

      // メッセージ追加
      useChatStore.getState().addMessage('ユーザー1', 'こんにちは')
      expect(useChatStore.getState().messages).toHaveLength(1)

      // クリア
      useChatStore.getState().clearMessages()
      expect(useChatStore.getState().messages).toEqual([])

      // 再追加
      useChatStore.getState().addMessage('ユーザー2', 'さようなら')
      expect(useChatStore.getState().messages).toHaveLength(1)
      expect(useChatStore.getState().messages[0].nickName).toBe('ユーザー2')
    })
  })
})
