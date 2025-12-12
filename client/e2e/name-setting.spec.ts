import { test, expect } from '@playwright/test'

/**
 * 名前設定E2Eテスト
 *
 * テスト対象:
 * - 有効な名前入力→ロビー遷移
 * - 空名前エラー表示
 * - 長すぎる名前エラー表示
 */

// WebSocketモック用のスクリプト
const mockWebSocketScript = `
  const originalWebSocket = window.WebSocket;
  const messageListeners = [];

  class MockWebSocket {
    static CONNECTING = 0;
    static OPEN = 1;
    static CLOSING = 2;
    static CLOSED = 3;

    readyState = MockWebSocket.CONNECTING;
    url = '';

    constructor(url) {
      this.url = url;
      window.__mockWebSocket = this;

      // 接続を非同期でシミュレート
      setTimeout(() => {
        this.readyState = MockWebSocket.OPEN;
        if (this.onopen) this.onopen(new Event('open'));
      }, 10);
    }

    send(data) {
      const message = JSON.parse(data);

      // SET_NAMEメッセージへの応答
      if (message.type === 'SET_NAME') {
        setTimeout(() => {
          const response = JSON.stringify({
            type: 'NAME_SET',
            nickName: message.nickName
          });
          if (this.onmessage) {
            this.onmessage({ data: response });
          }
        }, 50);
      }
    }

    close() {
      this.readyState = MockWebSocket.CLOSED;
      if (this.onclose) this.onclose(new CloseEvent('close'));
    }

    addEventListener(type, listener) {
      if (type === 'message') {
        messageListeners.push(listener);
      }
    }

    removeEventListener(type, listener) {
      // no-op for simplicity
    }
  }

  window.WebSocket = MockWebSocket;
`

test.describe('名前設定', () => {
  test.beforeEach(async ({ page }) => {
    // WebSocketをモックしてからページにアクセス
    await page.addInitScript(mockWebSocketScript)
    await page.goto('/')
  })

  test('有効な名前入力でロビーに遷移する', async ({ page }) => {
    // 名前入力フォームが表示されていることを確認
    const input = page.getByPlaceholder('ニックネームを入力')
    await expect(input).toBeVisible()

    // 名前を入力
    await input.fill('テストユーザー')

    // 参加するボタンをクリック
    const submitButton = page.getByRole('button', { name: '参加する' })
    await expect(submitButton).toBeEnabled()
    await submitButton.click()

    // ロビーページに遷移することを確認
    await expect(page).toHaveURL('/lobby')
  })

  test('空の名前でエラーが表示される', async ({ page }) => {
    // 参加するボタンをクリック（名前未入力のまま）
    const submitButton = page.getByRole('button', { name: '参加する' })
    await submitButton.click()

    // エラーメッセージが表示されることを確認
    const errorMessage = page.getByText('ニックネームを入力してください')
    await expect(errorMessage).toBeVisible()

    // URLが変わっていないことを確認
    await expect(page).toHaveURL('/')
  })

  test('21文字以上の名前でエラーが表示される', async ({ page }) => {
    // 21文字の名前を入力
    const input = page.getByPlaceholder('ニックネームを入力')
    await input.fill('あいうえおかきくけこさしすせそたちつてとな') // 21文字

    // 参加するボタンをクリック
    const submitButton = page.getByRole('button', { name: '参加する' })
    await submitButton.click()

    // エラーメッセージが表示されることを確認
    const errorMessage = page.getByText('20文字以内で入力してください')
    await expect(errorMessage).toBeVisible()

    // URLが変わっていないことを確認
    await expect(page).toHaveURL('/')
  })

  test('スペースのみの名前でエラーが表示される', async ({ page }) => {
    // スペースのみを入力
    const input = page.getByPlaceholder('ニックネームを入力')
    await input.fill('   ')

    // 参加するボタンをクリック
    const submitButton = page.getByRole('button', { name: '参加する' })
    await submitButton.click()

    // エラーメッセージが表示されることを確認
    const errorMessage = page.getByText('ニックネームを入力してください')
    await expect(errorMessage).toBeVisible()

    // URLが変わっていないことを確認
    await expect(page).toHaveURL('/')
  })

  test('20文字ちょうどの名前で正常に遷移する', async ({ page }) => {
    // 20文字の名前を入力
    const input = page.getByPlaceholder('ニックネームを入力')
    await input.fill('あいうえおかきくけこさしすせそたちつてと') // 20文字

    // 参加するボタンをクリック
    const submitButton = page.getByRole('button', { name: '参加する' })
    await submitButton.click()

    // ロビーページに遷移することを確認
    await expect(page).toHaveURL('/lobby')
  })
})
