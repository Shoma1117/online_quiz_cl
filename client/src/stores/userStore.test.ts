/**
 * UserStore テスト
 *
 * ユーザー情報（ニックネーム）を管理するZustand storeのテスト
 */
import { describe, it, expect, beforeEach } from 'vitest'
import { useUserStore } from './userStore'

describe('UserStore', () => {
  beforeEach(() => {
    // 各テスト前にstoreをリセット
    useUserStore.getState().reset()
  })

  describe('初期状態', () => {
    it('初期状態で nickName は null である', () => {
      const state = useUserStore.getState()

      expect(state.nickName).toBeNull()
    })

    it('初期状態で isNameSet は false である', () => {
      const state = useUserStore.getState()

      expect(state.isNameSet).toBe(false)
    })
  })

  describe('setNickName() アクション', () => {
    it('有効なニックネームを設定できる', () => {
      const result = useUserStore.getState().setNickName('テストユーザー')

      expect(result).toBe(true)
      expect(useUserStore.getState().nickName).toBe('テストユーザー')
    })

    it('1文字のニックネームを設定できる（境界値）', () => {
      const result = useUserStore.getState().setNickName('A')

      expect(result).toBe(true)
      expect(useUserStore.getState().nickName).toBe('A')
    })

    it('20文字のニックネームを設定できる（境界値）', () => {
      const name = 'あ'.repeat(20)
      const result = useUserStore.getState().setNickName(name)

      expect(result).toBe(true)
      expect(useUserStore.getState().nickName).toBe(name)
    })

    it('空文字は設定できない', () => {
      const result = useUserStore.getState().setNickName('')

      expect(result).toBe(false)
      expect(useUserStore.getState().nickName).toBeNull()
    })

    it('21文字以上は設定できない', () => {
      const name = 'あ'.repeat(21)
      const result = useUserStore.getState().setNickName(name)

      expect(result).toBe(false)
      expect(useUserStore.getState().nickName).toBeNull()
    })

    it('空白のみのニックネームは設定できない', () => {
      const result = useUserStore.getState().setNickName('   ')

      expect(result).toBe(false)
      expect(useUserStore.getState().nickName).toBeNull()
    })

    it('前後の空白はトリムされる', () => {
      const result = useUserStore.getState().setNickName('  テスト  ')

      expect(result).toBe(true)
      expect(useUserStore.getState().nickName).toBe('テスト')
    })

    it('ニックネームを上書きできる', () => {
      useUserStore.getState().setNickName('最初の名前')
      useUserStore.getState().setNickName('新しい名前')

      expect(useUserStore.getState().nickName).toBe('新しい名前')
    })
  })

  describe('confirmNameSet() アクション', () => {
    it('confirmNameSet() で isNameSet が true になる', () => {
      useUserStore.getState().setNickName('ユーザー')
      useUserStore.getState().confirmNameSet()

      expect(useUserStore.getState().isNameSet).toBe(true)
    })

    it('ニックネーム設定前でも isNameSet を true にできる', () => {
      useUserStore.getState().confirmNameSet()

      expect(useUserStore.getState().isNameSet).toBe(true)
    })
  })

  describe('reset() アクション', () => {
    it('reset() で全ての状態が初期化される', () => {
      // 状態を変更する
      useUserStore.getState().setNickName('テストユーザー')
      useUserStore.getState().confirmNameSet()

      // リセット
      useUserStore.getState().reset()

      const state = useUserStore.getState()
      expect(state.nickName).toBeNull()
      expect(state.isNameSet).toBe(false)
    })
  })

  describe('状態遷移テスト', () => {
    it('ニックネーム設定 → 確認 → リセットの遷移', () => {
      const store = useUserStore.getState()

      // 初期状態
      expect(store.nickName).toBeNull()
      expect(store.isNameSet).toBe(false)

      // ニックネーム設定
      store.setNickName('プレイヤー1')
      expect(useUserStore.getState().nickName).toBe('プレイヤー1')
      expect(useUserStore.getState().isNameSet).toBe(false)

      // 確認（NAME_SET受信）
      useUserStore.getState().confirmNameSet()
      expect(useUserStore.getState().nickName).toBe('プレイヤー1')
      expect(useUserStore.getState().isNameSet).toBe(true)

      // リセット
      useUserStore.getState().reset()
      expect(useUserStore.getState().nickName).toBeNull()
      expect(useUserStore.getState().isNameSet).toBe(false)
    })
  })
})
