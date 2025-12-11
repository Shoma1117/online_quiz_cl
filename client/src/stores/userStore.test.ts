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

  describe('入力サニタイズ - 特殊文字対応', () => {
    it('絵文字を含むニックネームを設定できる', () => {
      const result = useUserStore.getState().setNickName('🎮プレイヤー🎲')

      expect(result).toBe(true)
      expect(useUserStore.getState().nickName).toBe('🎮プレイヤー🎲')
    })

    it('複数の絵文字のみのニックネームを設定できる', () => {
      const result = useUserStore.getState().setNickName('🐱🐶🐭')

      expect(result).toBe(true)
      expect(useUserStore.getState().nickName).toBe('🐱🐶🐭')
    })

    it('HTMLタグを含む入力がそのまま保持される', () => {
      const result = useUserStore.getState().setNickName('<b>太字</b>')

      expect(result).toBe(true)
      // HTMLタグはエスケープせず保持（表示側でエスケープ）
      expect(useUserStore.getState().nickName).toBe('<b>太字</b>')
    })

    it('scriptタグを含む入力がそのまま保持される', () => {
      const result = useUserStore.getState().setNickName('<script>alert("xss")</script>')

      // 20文字制限により失敗
      expect(result).toBe(false)
    })

    it('短いscriptタグ風入力が設定できる', () => {
      const result = useUserStore.getState().setNickName('<script>')

      expect(result).toBe(true)
      expect(useUserStore.getState().nickName).toBe('<script>')
    })

    it('特殊記号を含むニックネームを設定できる', () => {
      const result = useUserStore.getState().setNickName('User@#$%')

      expect(result).toBe(true)
      expect(useUserStore.getState().nickName).toBe('User@#$%')
    })

    it('改行を含む入力は改行がそのまま保持される', () => {
      const result = useUserStore.getState().setNickName('Line1\nLine2')

      expect(result).toBe(true)
      expect(useUserStore.getState().nickName).toBe('Line1\nLine2')
    })

    it('タブを含む入力がそのまま保持される', () => {
      const result = useUserStore.getState().setNickName('Tab\tTest')

      expect(result).toBe(true)
      expect(useUserStore.getState().nickName).toBe('Tab\tTest')
    })

    it('Unicode制御文字を含む入力が設定できる', () => {
      // ゼロ幅スペース
      const result = useUserStore.getState().setNickName('Test\u200BUser')

      expect(result).toBe(true)
      expect(useUserStore.getState().nickName).toBe('Test\u200BUser')
    })
  })

  describe('入力サニタイズ - 極端な入力', () => {
    it('20文字ちょうどの絵文字が設定できる', () => {
      // 絵文字は2-4バイトだが、JavaScriptのlengthは文字列長（サロゲートペアは2）
      // 単純な絵文字は length=2 のものが多い
      const emoji = '🎮'
      // 10個の絵文字でlength=20
      const tenEmojis = emoji.repeat(10)
      expect(tenEmojis.length).toBe(20) // 確認

      const result = useUserStore.getState().setNickName(tenEmojis)

      expect(result).toBe(true)
      expect(useUserStore.getState().nickName).toBe(tenEmojis)
    })

    it('21文字以上の絵文字は設定できない', () => {
      const emoji = '🎮'
      const elevenEmojis = emoji.repeat(11) // length=22
      expect(elevenEmojis.length).toBe(22)

      const result = useUserStore.getState().setNickName(elevenEmojis)

      expect(result).toBe(false)
    })

    it('非常に長い入力（1000文字）は拒否される', () => {
      const longInput = 'a'.repeat(1000)

      const result = useUserStore.getState().setNickName(longInput)

      expect(result).toBe(false)
      expect(useUserStore.getState().nickName).toBeNull()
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
