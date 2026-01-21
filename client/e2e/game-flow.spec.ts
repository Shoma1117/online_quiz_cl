import { test, expect } from '@playwright/test'

/**
 * ゲームフローE2Eテスト
 *
 * テスト対象:
 * - ゲーム開始→役職表示
 * - 質問→回答フロー
 * - 投票→結果表示
 * - 再戦
 */

// WebSocketモック用のスクリプト（ゲームフロー対応版）
const mockWebSocketScript = `
  const originalWebSocket = window.WebSocket;
  const messageListeners = [];

  // ゲーム状態管理
  let gamePhase = 'WAITING';
  let qaMessages = [];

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

        // ルームページ（/room/で始まるURL）の場合は自動的にPLAYER_JOINEDを送信
        if (window.location.pathname.startsWith('/room/')) {
          setTimeout(() => {
            const playerJoined = JSON.stringify({
              type: 'PLAYER_JOINED',
              roomId: 'test-room',
              nickName: 'テストユーザー',
              playerList: ['テストユーザー', 'プレイヤー2', 'プレイヤー3'],
              currentCount: 3,
              isHost: true
            });
            if (this.onmessage) {
              this.onmessage({ data: playerJoined });
            }
          }, 100);
        }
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

      // JOIN_ROOMメッセージへの応答
      if (message.type === 'JOIN_ROOM') {
        setTimeout(() => {
          const response = JSON.stringify({
            type: 'PLAYER_JOINED',
            roomId: message.roomId,
            nickName: 'テストユーザー',
            playerList: ['ホスト', 'プレイヤー2', 'テストユーザー'],
            currentCount: 3
          });
          if (this.onmessage) {
            this.onmessage({ data: response });
          }
        }, 50);
      }

      // START_GAMEメッセージへの応答
      if (message.type === 'START_GAME') {
        gamePhase = 'ROLE_ASSIGNING';
        setTimeout(() => {
          // GAME_STARTED送信
          const gameStarted = JSON.stringify({
            type: 'GAME_STARTED'
          });
          if (this.onmessage) {
            this.onmessage({ data: gameStarted });
          }
        }, 50);

        setTimeout(() => {
          // ROLE_ASSIGNED送信（市民として）
          const roleAssigned = JSON.stringify({
            type: 'ROLE_ASSIGNED',
            role: 'CITIZEN'
          });
          if (this.onmessage) {
            this.onmessage({ data: roleAssigned });
          }
        }, 100);
      }

      // ASK_QUESTIONメッセージへの応答
      if (message.type === 'ASK_QUESTION') {
        setTimeout(() => {
          const response = JSON.stringify({
            type: 'LLM_ANSWER',
            question: message.question,
            playerNickName: 'テストユーザー',
            answer: 'はい'
          });
          if (this.onmessage) {
            this.onmessage({ data: response });
          }
        }, 100);
      }

      // SUBMIT_ANSWERメッセージへの応答
      if (message.type === 'SUBMIT_ANSWER') {
        setTimeout(() => {
          // 「犬」が正解
          const isCorrect = message.answer === '犬';
          const response = JSON.stringify({
            type: 'ANSWER_RESULT',
            correct: isCorrect,
            playerId: 'player-1',
            playerNickName: 'テストユーザー',
            ...(isCorrect && { correctAnswer: '犬' })
          });
          if (this.onmessage) {
            this.onmessage({ data: response });
          }

          // 正解の場合は投票フェーズへ
          if (isCorrect) {
            setTimeout(() => {
              const votingStarted = JSON.stringify({
                type: 'VOTING_STARTED',
                timeLimit: 60,
                votablePlayers: [
                  { playerId: 'player-host', nickName: 'ホスト' },
                  { playerId: 'player-2', nickName: 'プレイヤー2' }
                ]
              });
              if (this.onmessage) {
                this.onmessage({ data: votingStarted });
              }
            }, 200);
          }
        }, 100);
      }

      // VOTE_INSIDERメッセージへの応答
      if (message.type === 'VOTE_INSIDER') {
        setTimeout(() => {
          const voteAccepted = JSON.stringify({
            type: 'VOTE_ACCEPTED',
            targetPlayerId: message.targetPlayerId
          });
          if (this.onmessage) {
            this.onmessage({ data: voteAccepted });
          }
        }, 50);

        // 投票完了後にゲーム終了
        setTimeout(() => {
          const gameEnded = JSON.stringify({
            type: 'GAME_ENDED',
            reason: 'VOTING_COMPLETED',
            votes: {
              'player-2': ['player-1', 'player-host']
            },
            insiderId: 'player-2',
            insiderNickName: 'プレイヤー2',
            insiderCaught: true,
            winnerTeam: 'CITIZEN',
            correctAnswer: '犬'
          });
          if (this.onmessage) {
            this.onmessage({ data: gameEnded });
          }
        }, 300);
      }

      // RESTART_GAMEメッセージへの応答
      if (message.type === 'RESTART_GAME') {
        setTimeout(() => {
          const gameRestarted = JSON.stringify({
            type: 'GAME_RESTARTED',
            roomId: 'test-room'
          });
          if (this.onmessage) {
            this.onmessage({ data: gameRestarted });
          }
        }, 100);
      }

      // LEAVE_ROOMメッセージへの応答
      if (message.type === 'LEAVE_ROOM') {
        setTimeout(() => {
          const leftRoom = JSON.stringify({
            type: 'LEFT_ROOM'
          });
          if (this.onmessage) {
            this.onmessage({ data: leftRoom });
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

  // ヘルパー関数：サーバーメッセージをシミュレート
  window.__simulateServerMessage = (message) => {
    if (window.__mockWebSocket && window.__mockWebSocket.onmessage) {
      window.__mockWebSocket.onmessage({ data: JSON.stringify(message) });
    }
  };
`

// ルームに参加するヘルパー
async function setupAndJoinRoom(page: import('@playwright/test').Page) {
  await page.addInitScript(mockWebSocketScript)
  await page.goto('/room/test-room')

  // 待機室が表示されるまで待機（WebSocket接続とPLAYER_JOINEDの処理を待つ）
  // CardTitleは<div>を使用しているためgetByTextを使用
  await expect(page.getByText('待機室', { exact: true })).toBeVisible({ timeout: 15000 })

  // E2Eテスト用: isHostをtrueに設定（ロビーフローをバイパスしているため）
  await page.evaluate(() => {
    // @ts-expect-error __roomStore is exposed for E2E testing
    if (window.__roomStore) {
      // @ts-expect-error __roomStore is exposed for E2E testing
      window.__roomStore.getState().setIsHost(true)
    }
  })

  // 状態更新後のReact再レンダリングを待つ
  await page.waitForTimeout(100)
}

test.describe('ゲームフロー - ゲーム開始→役職表示', () => {
  test('ホストがゲームを開始すると役職が表示される', async ({ page }) => {
    await setupAndJoinRoom(page)

    // ゲーム開始ボタンをクリック
    const startButton = page.getByRole('button', { name: 'ゲーム開始' })
    await expect(startButton).toBeVisible()
    await startButton.click()

    // 役職表示画面が表示されることを確認
    await expect(page.getByText('あなたの役職', { exact: true })).toBeVisible({ timeout: 10000 })

    // 市民として割り当てられたことを確認
    await expect(page.getByText('市民', { exact: true })).toBeVisible()
    await expect(page.getByText('あなたは市民です。質問してお題を当てましょう。')).toBeVisible()

    // 確認ボタンをクリック
    const confirmButton = page.getByRole('button', { name: '確認' })
    await expect(confirmButton).toBeVisible()
    await confirmButton.click()

    // 質問フェーズに遷移することを確認
    await expect(page.getByText('質問と回答', { exact: true })).toBeVisible({ timeout: 10000 })
  })

  test('インサイダーにはお題が表示される', async ({ page }) => {
    // インサイダー用のモックスクリプト
    const insiderMockScript = mockWebSocketScript.replace(
      `role: 'CITIZEN'`,
      `role: 'INSIDER', topic: '犬'`
    )
    await page.addInitScript(insiderMockScript)
    await page.goto('/room/test-room')

    // 待機室が表示されるまで待機
    await expect(page.getByText('待機室', { exact: true })).toBeVisible({ timeout: 15000 })

    // E2Eテスト用: isHostをtrueに設定（ロビーフローをバイパスしているため）
    await page.evaluate(() => {
      // @ts-expect-error __roomStore is exposed for E2E testing
      if (window.__roomStore) {
        // @ts-expect-error __roomStore is exposed for E2E testing
        window.__roomStore.getState().setIsHost(true)
      }
    })
    await page.waitForTimeout(100)

    // ゲーム開始
    await page.getByRole('button', { name: 'ゲーム開始' }).click()

    // インサイダーとして表示されることを確認
    await expect(page.getByText('インサイダー', { exact: true })).toBeVisible({ timeout: 10000 })
    await expect(page.getByText('あなたはインサイダーです。バレないように市民を誘導しましょう。')).toBeVisible()

    // お題が表示されることを確認
    await expect(page.getByText('お題')).toBeVisible()
    await expect(page.getByText('犬')).toBeVisible()
  })
})

test.describe('ゲームフロー - 質問→回答フロー', () => {
  test('質問を送信するとLLMの回答が表示される', async ({ page }) => {
    await setupAndJoinRoom(page)

    // ゲーム開始して質問フェーズへ
    await page.getByRole('button', { name: 'ゲーム開始' }).click()
    await expect(page.getByText('あなたの役職', { exact: true })).toBeVisible({ timeout: 10000 })
    await page.getByRole('button', { name: '確認' }).click()

    // 質問フェーズに到達
    await expect(page.getByText('質問と回答', { exact: true })).toBeVisible({ timeout: 10000 })

    // 質問を入力して送信
    const questionInput = page.getByPlaceholder('質問を入力...')
    await questionInput.fill('それは生き物ですか？')
    await page.getByRole('button', { name: '質問する' }).click()

    // 質問と回答が表示されることを確認
    await expect(page.getByText('それは生き物ですか？')).toBeVisible({ timeout: 10000 })
    await expect(page.getByText('はい')).toBeVisible()
  })

  test('不正解の回答を送信するとフィードバックが表示される', async ({ page }) => {
    await setupAndJoinRoom(page)

    // ゲーム開始して質問フェーズへ
    await page.getByRole('button', { name: 'ゲーム開始' }).click()
    await expect(page.getByText('あなたの役職', { exact: true })).toBeVisible({ timeout: 10000 })
    await page.getByRole('button', { name: '確認' }).click()
    await expect(page.getByText('質問と回答', { exact: true })).toBeVisible({ timeout: 10000 })

    // 不正解の回答を送信
    const answerInput = page.getByPlaceholder('回答を入力...')
    await answerInput.fill('猫')
    await page.getByRole('button', { name: '回答する' }).click()

    // 不正解フィードバックが表示されることを確認
    await expect(page.getByText('残念、不正解...')).toBeVisible({ timeout: 10000 })
  })

  test('正解の回答を送信すると正解表示後に投票フェーズへ遷移する', async ({ page }) => {
    await setupAndJoinRoom(page)

    // ゲーム開始して質問フェーズへ
    await page.getByRole('button', { name: 'ゲーム開始' }).click()
    await expect(page.getByText('あなたの役職', { exact: true })).toBeVisible({ timeout: 10000 })
    await page.getByRole('button', { name: '確認' }).click()
    await expect(page.getByText('質問と回答', { exact: true })).toBeVisible({ timeout: 10000 })

    // 正解の回答を送信
    const answerInput = page.getByPlaceholder('回答を入力...')
    await answerInput.fill('犬')
    await page.getByRole('button', { name: '回答する' }).click()

    // 正解フィードバックが表示されることを確認
    await expect(page.getByText('正解！')).toBeVisible({ timeout: 10000 })

    // 投票フェーズへボタンをクリック
    await page.getByRole('button', { name: '投票フェーズへ' }).click()

    // 投票フェーズに遷移することを確認
    await expect(page.getByTestId('voting-phase')).toBeVisible({ timeout: 10000 })
    await expect(page.getByText('インサイダー投票', { exact: true })).toBeVisible()
  })
})

test.describe('ゲームフロー - 投票→結果表示', () => {
  test('投票すると投票済み表示になり、ゲーム結果が表示される', async ({ page }) => {
    await setupAndJoinRoom(page)

    // ゲーム開始→質問フェーズ→正解→投票フェーズへ
    await page.getByRole('button', { name: 'ゲーム開始' }).click()
    await expect(page.getByText('あなたの役職', { exact: true })).toBeVisible({ timeout: 10000 })
    await page.getByRole('button', { name: '確認' }).click()
    await expect(page.getByText('質問と回答', { exact: true })).toBeVisible({ timeout: 10000 })

    // 正解して投票フェーズへ
    const answerInput = page.getByPlaceholder('回答を入力...')
    await answerInput.fill('犬')
    await page.getByRole('button', { name: '回答する' }).click()
    await expect(page.getByText('正解！')).toBeVisible({ timeout: 10000 })
    await page.getByRole('button', { name: '投票フェーズへ' }).click()
    await expect(page.getByTestId('voting-phase')).toBeVisible({ timeout: 10000 })

    // 投票対象が表示されていることを確認
    await expect(page.getByText('ホスト')).toBeVisible()
    await expect(page.getByText('プレイヤー2')).toBeVisible()

    // プレイヤー2に投票
    const voteButtons = page.getByRole('button', { name: '投票' })
    await voteButtons.nth(1).click()

    // 投票済み表示を確認
    await expect(page.getByText('投票済み')).toBeVisible({ timeout: 10000 })

    // ゲーム結果画面が表示されることを確認
    await expect(page.getByTestId('result-screen')).toBeVisible({ timeout: 10000 })
    await expect(page.getByText('ゲーム結果', { exact: true })).toBeVisible()

    // 勝利チームが表示されることを確認
    await expect(page.getByText('市民チームの勝利!')).toBeVisible()

    // インサイダーが公開されることを確認
    await expect(page.getByText('プレイヤー2').first()).toBeVisible()

    // 正解が表示されることを確認
    await expect(page.getByText('犬')).toBeVisible()
  })
})

test.describe('ゲームフロー - 再戦', () => {
  test('ホストが再戦ボタンをクリックすると待機室に戻る', async ({ page }) => {
    await setupAndJoinRoom(page)

    // ゲーム開始→質問フェーズ→正解→投票→結果へ
    await page.getByRole('button', { name: 'ゲーム開始' }).click()
    await expect(page.getByText('あなたの役職', { exact: true })).toBeVisible({ timeout: 10000 })
    await page.getByRole('button', { name: '確認' }).click()
    await expect(page.getByText('質問と回答', { exact: true })).toBeVisible({ timeout: 10000 })

    const answerInput = page.getByPlaceholder('回答を入力...')
    await answerInput.fill('犬')
    await page.getByRole('button', { name: '回答する' }).click()
    await expect(page.getByText('正解！')).toBeVisible({ timeout: 10000 })
    await page.getByRole('button', { name: '投票フェーズへ' }).click()
    await expect(page.getByTestId('voting-phase')).toBeVisible({ timeout: 10000 })

    const voteButtons = page.getByRole('button', { name: '投票' })
    await voteButtons.first().click()

    // 結果画面を待機
    await expect(page.getByTestId('result-screen')).toBeVisible({ timeout: 10000 })

    // 再戦ボタンをクリック
    const restartButton = page.getByRole('button', { name: '再戦する' })
    await expect(restartButton).toBeVisible({ timeout: 5000 })
    await restartButton.click()

    // 待機室に戻ることを確認
    await expect(page.getByText('待機室', { exact: true })).toBeVisible({ timeout: 10000 })
  })

  test('ロビーに戻るボタンをクリックするとロビーに遷移する', async ({ page }) => {
    await setupAndJoinRoom(page)

    // ゲーム開始→質問フェーズ→正解→投票→結果へ
    await page.getByRole('button', { name: 'ゲーム開始' }).click()
    await expect(page.getByText('あなたの役職', { exact: true })).toBeVisible({ timeout: 10000 })
    await page.getByRole('button', { name: '確認' }).click()
    await expect(page.getByText('質問と回答', { exact: true })).toBeVisible({ timeout: 10000 })

    const answerInput = page.getByPlaceholder('回答を入力...')
    await answerInput.fill('犬')
    await page.getByRole('button', { name: '回答する' }).click()
    await expect(page.getByText('正解！')).toBeVisible({ timeout: 10000 })
    await page.getByRole('button', { name: '投票フェーズへ' }).click()
    await expect(page.getByTestId('voting-phase')).toBeVisible({ timeout: 10000 })

    const voteButtons = page.getByRole('button', { name: '投票' })
    await voteButtons.first().click()

    // 結果画面を待機
    await expect(page.getByTestId('result-screen')).toBeVisible({ timeout: 10000 })

    // ロビーに戻るボタンをクリック
    await page.getByRole('button', { name: 'ロビーに戻る' }).click()

    // ロビーに遷移することを確認
    await page.waitForURL('/lobby', { timeout: 10000 })
  })
})
