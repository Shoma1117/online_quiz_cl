import { test, expect } from '@playwright/test'

/**
 * ロビーE2Eテスト
 *
 * テスト対象:
 * - ルーム一覧表示
 * - ルーム作成
 * - ルーム参加
 */

// WebSocketモック用のスクリプト（ロビー対応版）
const mockWebSocketScript = `
  const originalWebSocket = window.WebSocket;
  const messageListeners = [];

  // ルーム一覧のモックデータ
  const mockRooms = [
    {
      roomId: 'room-1',
      roomName: 'テストルーム1',
      category: '動物',
      hostName: 'ホスト1',
      playerCount: 6,
      currentCount: 2
    },
    {
      roomId: 'room-2',
      roomName: 'テストルーム2',
      category: '食べ物',
      hostName: 'ホスト2',
      playerCount: 6,
      currentCount: 5
    }
  ];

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

      // GET_ROOM_LISTメッセージへの応答
      if (message.type === 'GET_ROOM_LIST') {
        setTimeout(() => {
          const response = JSON.stringify({
            type: 'ROOM_LIST',
            rooms: mockRooms
          });
          if (this.onmessage) {
            this.onmessage({ data: response });
          }
        }, 50);
      }

      // CREATE_ROOMメッセージへの応答
      if (message.type === 'CREATE_ROOM') {
        setTimeout(() => {
          const response = JSON.stringify({
            type: 'ROOM_CREATED',
            roomId: 'new-room-123'
          });
          if (this.onmessage) {
            this.onmessage({ data: response });
          }
        }, 200);
      }

      // JOIN_ROOMメッセージへの応答
      if (message.type === 'JOIN_ROOM') {
        const joinedRoomId = message.roomId;
        setTimeout(() => {
          const response = JSON.stringify({
            type: 'PLAYER_JOINED',
            roomId: joinedRoomId,
            nickName: 'テストユーザー',
            playerList: ['ホスト1', 'テストユーザー'],
            currentCount: 2
          });
          if (this.onmessage) {
            this.onmessage({ data: response });
          }
        }, 200);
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

// 名前設定後にロビーに遷移するヘルパー
async function setupAndNavigateToLobby(page: import('@playwright/test').Page) {
  await page.addInitScript(mockWebSocketScript)
  await page.goto('/')

  // 名前入力フォームが表示されるまで待機
  const input = page.getByPlaceholder('ニックネームを入力')
  await expect(input).toBeVisible({ timeout: 10000 })

  // 名前を入力してロビーに遷移
  await input.fill('テストユーザー')

  const submitButton = page.getByRole('button', { name: '参加する' })
  await expect(submitButton).toBeEnabled()
  await submitButton.click()

  // ロビーページに遷移することを確認（タイムアウトを長めに設定）
  await page.waitForURL('/lobby', { timeout: 10000 })
}

test.describe('ロビー - ルーム一覧表示', () => {
  test('ルーム一覧が表示される', async ({ page }) => {
    await setupAndNavigateToLobby(page)

    // ロビーヘッダーが表示されていることを確認
    await expect(page.getByRole('heading', { name: 'ロビー' })).toBeVisible()

    // ルーム作成ボタンが表示されていることを確認
    await expect(page.getByRole('button', { name: 'ルームを作成' })).toBeVisible()

    // ルーム一覧が表示されていることを確認
    await expect(page.getByText('テストルーム1')).toBeVisible()
    await expect(page.getByText('テストルーム2')).toBeVisible()
  })

  test('ルーム情報が正しく表示される', async ({ page }) => {
    await setupAndNavigateToLobby(page)

    // ルーム1の詳細情報を確認
    await expect(page.getByText('ホスト: ホスト1')).toBeVisible()
    await expect(page.getByText('カテゴリ: 動物')).toBeVisible()
    await expect(page.getByText('2 / 6')).toBeVisible()

    // ルーム2の詳細情報を確認
    await expect(page.getByText('ホスト: ホスト2')).toBeVisible()
    await expect(page.getByText('カテゴリ: 食べ物')).toBeVisible()
    await expect(page.getByText('5 / 6')).toBeVisible()
  })
})

test.describe('ロビー - ルーム作成', () => {
  test('ルーム作成モーダルが開閉できる', async ({ page }) => {
    await setupAndNavigateToLobby(page)

    // ルーム作成ボタンをクリック
    await page.getByRole('button', { name: 'ルームを作成' }).click()

    // モーダルが表示されることを確認
    await expect(page.getByRole('heading', { name: 'ルームを作成' })).toBeVisible()
    await expect(page.getByPlaceholder('ルーム名を入力')).toBeVisible()

    // キャンセルボタンでモーダルを閉じる
    await page.getByRole('button', { name: 'キャンセル' }).click()

    // モーダルが閉じることを確認
    await expect(page.getByPlaceholder('ルーム名を入力')).not.toBeVisible()
  })

  test('ルームを作成してルームページに遷移する', async ({ page }) => {
    await setupAndNavigateToLobby(page)

    // ルーム作成ボタンをクリック
    await page.getByRole('button', { name: 'ルームを作成' }).click()

    // ルーム名を入力
    await page.getByPlaceholder('ルーム名を入力').fill('新しいルーム')

    // カテゴリを選択
    await page.getByRole('combobox', { name: 'カテゴリ' }).click()
    await page.getByRole('option', { name: '動物' }).click()

    // 作成ボタンをクリック
    await page.getByRole('button', { name: '作成' }).click()

    // ルームページに遷移することを確認（タイムアウトを長めに設定）
    await page.waitForURL('/room/new-room-123', { timeout: 10000 })
  })

  test('ルーム名未入力でエラーが表示される', async ({ page }) => {
    await setupAndNavigateToLobby(page)

    // ルーム作成ボタンをクリック
    await page.getByRole('button', { name: 'ルームを作成' }).click()

    // ルーム名を入力せずに作成ボタンをクリック
    await page.getByRole('button', { name: '作成' }).click()

    // エラーメッセージが表示されることを確認
    await expect(page.getByRole('alert')).toHaveText('ルーム名を入力してください')
  })
})

test.describe('ロビー - ルーム参加', () => {
  test('ルームをクリックしてルームページに遷移する', async ({ page }) => {
    await setupAndNavigateToLobby(page)

    // ルーム1のカードをクリック（ルーム名を含むボタン要素）
    const roomCard = page.locator('button').filter({ hasText: 'テストルーム1' })
    await roomCard.click()

    // ルームページに遷移することを確認（タイムアウトを長めに設定）
    await page.waitForURL('/room/room-1', { timeout: 10000 })
  })
})
