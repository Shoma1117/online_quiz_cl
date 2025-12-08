# Implementation Tasks: クライアントサイドTDD開発

**Branch**: `001-client-tdd` | **Date**: 2025-12-08
**Spec**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md)

## Task Legend

- **Priority**: P1 (必須) > P2 (重要) > P3 (あると良い)
- **Status**: [ ] 未着手, [x] 完了, [~] 進行中
- **TDD**: 🧪 テスト先行必須

---

## Phase 1: プロジェクトセットアップ

### 1.1 ディレクトリ構造作成

- [ ] `client/src/lib/websocket/` ディレクトリ作成
- [ ] `client/src/stores/` ディレクトリ作成
- [ ] `client/src/hooks/` ディレクトリ作成
- [ ] `client/src/types/` ディレクトリ作成
- [ ] `client/src/components/lobby/` ディレクトリ作成
- [ ] `client/src/components/game/` ディレクトリ作成
- [ ] `client/e2e/` ディレクトリ作成

### 1.2 テスト環境確認

- [ ] Vitest動作確認 (`npm run test`)
- [ ] Testing Library動作確認
- [ ] mock-socket動作確認
- [ ] Playwright動作確認 (`npm run e2e`)

### 1.3 型定義コピー

- [ ] `specs/001-client-tdd/contracts/websocket-messages.ts` → `client/src/types/websocket.ts` にコピー
- [ ] 追加の型定義を `client/src/types/index.ts` に作成

---

## Phase 2: 基盤実装 (Layer 1)

> **依存関係**: なし
> **目標カバレッジ**: handlers.ts 100%

### 2.1 WebSocketメッセージハンドラ (US1: P1) 🧪

**ファイル**: `lib/websocket/handlers.ts`, `lib/websocket/handlers.test.ts`

#### 2.1.1 テスト作成

- [ ] `handlers.test.ts` ファイル作成
- [ ] `NAME_SET` メッセージハンドラテスト
- [ ] `ROOM_LIST` メッセージハンドラテスト
- [ ] `ROOM_CREATED` メッセージハンドラテスト
- [ ] `PLAYER_JOINED` メッセージハンドラテスト
- [ ] `PLAYER_LEFT` メッセージハンドラテスト
- [ ] `LEFT_ROOM` メッセージハンドラテスト
- [ ] `ROOM_WILL_DELETE` メッセージハンドラテスト
- [ ] `ROOM_DELETED` メッセージハンドラテスト
- [ ] `GAME_STARTED` メッセージハンドラテスト
- [ ] `ROLE_ASSIGNED` メッセージハンドラテスト
- [ ] `LLM_ANSWER` メッセージハンドラテスト
- [ ] `ANSWER_RESULT` メッセージハンドラテスト
- [ ] `VOTING_STARTED` メッセージハンドラテスト
- [ ] `VOTE_ACCEPTED` メッセージハンドラテスト
- [ ] `GAME_ENDED` メッセージハンドラテスト
- [ ] `GAME_RESTARTED` メッセージハンドラテスト
- [ ] `chat` メッセージハンドラテスト
- [ ] エラーメッセージハンドラテスト（全ErrorCode）

#### 2.1.2 実装

- [ ] `handlers.ts` ファイル作成
- [ ] `handleServerMessage()` メイン関数実装
- [ ] 各メッセージタイプのハンドラ実装
- [ ] TypeGuard関数実装
- [ ] テスト実行・100%カバレッジ確認

### 2.2 ConnectionStore (US1: P1) 🧪

**ファイル**: `stores/connectionStore.ts`, `stores/connectionStore.test.ts`

#### 2.2.1 テスト作成

- [ ] `connectionStore.test.ts` ファイル作成
- [ ] 初期状態テスト (`status: 'disconnected'`)
- [ ] `connect()` アクションテスト
- [ ] `setConnected()` アクションテスト
- [ ] `setError()` アクションテスト
- [ ] `disconnect()` アクションテスト
- [ ] 再接続ロジックテスト (`reconnectAttempts`)
- [ ] 状態遷移テスト (disconnected → connecting → connected)

#### 2.2.2 実装

- [ ] `connectionStore.ts` ファイル作成
- [ ] `ConnectionState` インターフェース定義
- [ ] `useConnectionStore` Zustand store作成
- [ ] アクション実装
- [ ] テスト実行・90%+カバレッジ確認

### 2.3 UserStore (US2: P1) 🧪

**ファイル**: `stores/userStore.ts`, `stores/userStore.test.ts`

#### 2.3.1 テスト作成

- [ ] `userStore.test.ts` ファイル作成
- [ ] 初期状態テスト (`isNameSet: false`, `nickName: null`)
- [ ] `setNickName()` アクションテスト
- [ ] `confirmNameSet()` アクションテスト
- [ ] `reset()` アクションテスト
- [ ] ニックネームバリデーションテスト (1-20文字)

#### 2.3.2 実装

- [ ] `userStore.ts` ファイル作成
- [ ] `UserState` インターフェース定義
- [ ] `useUserStore` Zustand store作成
- [ ] アクション実装
- [ ] テスト実行・90%+カバレッジ確認

### 2.4 WebSocketクライアント (US1: P1) 🧪

**ファイル**: `lib/websocket/client.ts`, `lib/websocket/client.test.ts`

#### 2.4.1 テスト作成

- [ ] `client.test.ts` ファイル作成
- [ ] mock-socketセットアップ
- [ ] 接続成功テスト
- [ ] 接続失敗テスト
- [ ] メッセージ送信テスト
- [ ] メッセージ受信テスト
- [ ] 切断テスト
- [ ] 再接続テスト
- [ ] Pingテスト (30秒間隔)

#### 2.4.2 実装

- [ ] `client.ts` ファイル作成
- [ ] `WebSocketClient` クラス作成
- [ ] `connect()` メソッド実装
- [ ] `send()` メソッド実装
- [ ] `disconnect()` メソッド実装
- [ ] Ping送信ロジック実装 (30秒間隔)
- [ ] イベントハンドラ実装
- [ ] テスト実行・80%+カバレッジ確認

### 2.5 useWebSocket フック (US1: P1) 🧪

**ファイル**: `hooks/useWebSocket.ts`, `hooks/useWebSocket.test.ts`

#### 2.5.1 テスト作成

- [ ] `useWebSocket.test.ts` ファイル作成
- [ ] `renderHook` セットアップ
- [ ] 初期化時に接続開始テスト
- [ ] `isConnected` 状態テスト
- [ ] `send()` 関数テスト
- [ ] `disconnect()` 関数テスト
- [ ] コンポーネントアンマウント時の切断テスト

#### 2.5.2 実装

- [ ] `useWebSocket.ts` ファイル作成
- [ ] connectionStore統合
- [ ] WebSocketClient統合
- [ ] メッセージハンドラ統合
- [ ] テスト実行・80%+カバレッジ確認

---

## Phase 3: User Story 2 - ニックネーム設定 (P1) 🧪

> **依存関係**: Phase 2完了
> **AC**: AS-001

### 3.1 名前入力画面テスト

**ファイル**: `app/page.test.tsx`

- [ ] 名前入力フォーム表示テスト
- [ ] 空入力時のエラー表示テスト
- [ ] 21文字以上入力時のエラー表示テスト
- [ ] 送信ボタンクリック時のSET_NAME送信テスト
- [ ] NAME_SET受信後のロビー遷移テスト

### 3.2 名前入力画面実装

**ファイル**: `app/page.tsx`

- [ ] 名前入力フォームUI実装
- [ ] バリデーション実装
- [ ] useWebSocket統合
- [ ] ルーティング実装 (`/lobby`へ遷移)
- [ ] テスト実行・70%+カバレッジ確認

---

## Phase 4: User Story 3 - ルーム一覧・作成・参加 (P1) 🧪

> **依存関係**: Phase 3完了
> **AC**: AS-002, AS-003, AS-004

### 4.1 RoomStore 🧪

**ファイル**: `stores/roomStore.ts`, `stores/roomStore.test.ts`

#### 4.1.1 テスト作成

- [ ] `roomStore.test.ts` ファイル作成
- [ ] 初期状態テスト
- [ ] `setRooms()` アクションテスト
- [ ] `setCurrentRoom()` アクションテスト
- [ ] `setPlayers()` アクションテスト
- [ ] `addPlayer()` アクションテスト
- [ ] `removePlayer()` アクションテスト
- [ ] `setIsHost()` アクションテスト
- [ ] `reset()` アクションテスト

#### 4.1.2 実装

- [ ] `roomStore.ts` ファイル作成
- [ ] `RoomState` インターフェース定義
- [ ] `useRoomStore` Zustand store作成
- [ ] アクション実装
- [ ] テスト実行・90%+カバレッジ確認

### 4.2 ロビー画面テスト

**ファイル**: `app/lobby/page.test.tsx`

- [ ] ルーム一覧表示テスト
- [ ] ルーム作成ボタン表示テスト
- [ ] 空のルーム一覧テスト
- [ ] GET_ROOM_LIST自動送信テスト

### 4.3 ロビー画面実装

**ファイル**: `app/lobby/page.tsx`

- [ ] ロビーページレイアウト実装
- [ ] RoomStoreとの統合
- [ ] テスト実行確認

### 4.4 RoomListコンポーネント 🧪

**ファイル**: `components/lobby/RoomList.tsx`, `components/lobby/RoomList.test.tsx`

#### 4.4.1 テスト作成

- [ ] `RoomList.test.tsx` ファイル作成
- [ ] ルーム一覧表示テスト
- [ ] ルームクリック時のJOIN_ROOM送信テスト
- [ ] 満員ルームの表示テスト
- [ ] カテゴリ表示テスト

#### 4.4.2 実装

- [ ] `RoomList.tsx` ファイル作成
- [ ] ルームカード実装
- [ ] 参加ボタン実装
- [ ] テスト実行・70%+カバレッジ確認

### 4.5 CreateRoomModalコンポーネント 🧪

**ファイル**: `components/lobby/CreateRoomModal.tsx`, `components/lobby/CreateRoomModal.test.tsx`

#### 4.5.1 テスト作成

- [ ] `CreateRoomModal.test.tsx` ファイル作成
- [ ] モーダル表示/非表示テスト
- [ ] ルーム名入力テスト
- [ ] カテゴリ選択テスト
- [ ] CREATE_ROOM送信テスト
- [ ] バリデーションエラーテスト

#### 4.5.2 実装

- [ ] `CreateRoomModal.tsx` ファイル作成
- [ ] モーダルUI実装
- [ ] フォーム実装
- [ ] カテゴリセレクト実装
- [ ] テスト実行・70%+カバレッジ確認

---

## Phase 5: User Story 4 - プレイヤー間チャット (P2) 🧪

> **依存関係**: Phase 4完了
> **AC**: AS-005

### 5.1 ChatStore 🧪

**ファイル**: `stores/chatStore.ts`, `stores/chatStore.test.ts`

#### 5.1.1 テスト作成

- [ ] `chatStore.test.ts` ファイル作成
- [ ] 初期状態テスト (`messages: []`)
- [ ] `addMessage()` アクションテスト
- [ ] `clearMessages()` アクションテスト
- [ ] メッセージ上限テスト (100件)

#### 5.1.2 実装

- [ ] `chatStore.ts` ファイル作成
- [ ] `ChatState` インターフェース定義
- [ ] `useGameStore` Zustand store作成
- [ ] アクション実装
- [ ] テスト実行・90%+カバレッジ確認

### 5.2 ChatPanelコンポーネント 🧪

**ファイル**: `components/game/ChatPanel.tsx`, `components/game/ChatPanel.test.tsx`

#### 5.2.1 テスト作成

- [ ] `ChatPanel.test.tsx` ファイル作成
- [ ] メッセージ一覧表示テスト
- [ ] 入力フォーム表示テスト
- [ ] メッセージ送信テスト (`chat` type)
- [ ] 自分のメッセージスタイル区別テスト
- [ ] 空メッセージ送信不可テスト
- [ ] Q&Aエリアとの分離表示テスト (AS-005-3)
- [ ] 投票フェーズでのチャット送信テスト (AS-005-4)

### 5.3 チャット表示制御テスト 🧪

- [ ] ロビー画面でChatPanel非表示テスト (AS-005-6)
- [ ] ルーム参加後にChatPanel表示テスト
- [ ] 全フェーズ（WAITING/QUESTIONING/VOTING/RESULTS）でチャット可能テスト

#### 5.2.2 実装

- [ ] `ChatPanel.tsx` ファイル作成
- [ ] メッセージリスト実装
- [ ] 入力フォーム実装
- [ ] 自動スクロール実装
- [ ] テスト実行・70%+カバレッジ確認

---

## Phase 6: User Story 5 - 待機室・ゲーム開始 (P2) 🧪

> **依存関係**: Phase 5完了
> **AC**: AS-006

### 6.1 WaitingRoomコンポーネント 🧪

**ファイル**: `components/game/WaitingRoom.tsx`, `components/game/WaitingRoom.test.tsx`

#### 6.1.1 テスト作成

- [ ] `WaitingRoom.test.tsx` ファイル作成
- [ ] プレイヤー一覧表示テスト
- [ ] ホスト表示テスト
- [ ] ゲーム開始ボタン表示テスト (ホストのみ)
- [ ] ゲーム開始ボタン非活性テスト (3人未満)
- [ ] START_GAME送信テスト
- [ ] 退出ボタンテスト

#### 6.1.2 実装

- [ ] `WaitingRoom.tsx` ファイル作成
- [ ] プレイヤーリスト実装
- [ ] ホスト専用UI実装
- [ ] ゲーム開始ボタン実装
- [ ] 退出ボタン実装
- [ ] テスト実行・70%+カバレッジ確認

### 6.2 ルームページ 🧪

**ファイル**: `app/room/[roomId]/page.tsx`, `app/room/[roomId]/page.test.tsx`

- [ ] ページテスト作成
- [ ] フェーズに応じたコンポーネント表示実装
- [ ] ChatPanel統合
- [ ] テスト実行確認

---

## Phase 7: User Story 6 - 役職割り当て表示 (P2) 🧪

> **依存関係**: Phase 6完了
> **AC**: AS-007

### 7.1 GameStore 🧪

**ファイル**: `stores/gameStore.ts`, `stores/gameStore.test.ts`

#### 7.1.1 テスト作成

- [ ] `gameStore.test.ts` ファイル作成
- [ ] 初期状態テスト
- [ ] `setPhase()` アクションテスト
- [ ] `setRole()` アクションテスト
- [ ] `setTopic()` アクションテスト (インサイダーのみ)
- [ ] `setTimeRemaining()` アクションテスト
- [ ] `addQAMessage()` アクションテスト
- [ ] `setCorrectAnswer()` アクションテスト
- [ ] `setVotablePlayers()` アクションテスト
- [ ] `setMyVote()` アクションテスト
- [ ] `setVotes()` アクションテスト
- [ ] `setResult()` アクションテスト
- [ ] `reset()` アクションテスト

#### 7.1.2 実装

- [ ] `gameStore.ts` ファイル作成
- [ ] `GameState` インターフェース定義
- [ ] `useGameStore` Zustand store作成
- [ ] アクション実装
- [ ] テスト実行・90%+カバレッジ確認

### 7.2 RoleRevealコンポーネント 🧪

**ファイル**: `components/game/RoleReveal.tsx`, `components/game/RoleReveal.test.tsx`

#### 7.2.1 テスト作成

- [ ] `RoleReveal.test.tsx` ファイル作成
- [ ] 市民役職表示テスト
- [ ] インサイダー役職表示テスト
- [ ] お題表示テスト (インサイダーのみ)
- [ ] 確認ボタンテスト

#### 7.2.2 実装

- [ ] `RoleReveal.tsx` ファイル作成
- [ ] 役職表示UI実装
- [ ] お題表示UI実装
- [ ] アニメーション実装
- [ ] テスト実行・70%+カバレッジ確認

---

## Phase 8: User Story 7 - 質問フェーズ (P2) 🧪

> **依存関係**: Phase 7完了
> **AC**: AS-008

### 8.1 QuestionPhaseコンポーネント 🧪

**ファイル**: `components/game/QuestionPhase.tsx`, `components/game/QuestionPhase.test.tsx`

#### 8.1.1 テスト作成

- [ ] `QuestionPhase.test.tsx` ファイル作成
- [ ] タイマー表示テスト (180秒)
- [ ] Q&Aメッセージ一覧表示テスト
- [ ] 質問入力フォーム表示テスト
- [ ] ASK_QUESTION送信テスト
- [ ] LLM_ANSWER受信・表示テスト
- [ ] 回答入力フォーム表示テスト
- [ ] SUBMIT_ANSWER送信テスト
- [ ] ANSWER_RESULT表示テスト (正解/不正解)
- [ ] 正解時の投票フェーズ遷移テスト

#### 8.1.2 実装

- [ ] `QuestionPhase.tsx` ファイル作成
- [ ] タイマーコンポーネント実装
- [ ] Q&Aメッセージリスト実装
- [ ] 質問入力フォーム実装
- [ ] 回答入力フォーム実装
- [ ] テスト実行・70%+カバレッジ確認

### 8.2 Timerコンポーネント 🧪

**ファイル**: `components/game/Timer.tsx`, `components/game/Timer.test.tsx`

- [ ] `Timer.test.tsx` ファイル作成
- [ ] カウントダウン表示テスト
- [ ] 残り30秒警告テスト
- [ ] 時間切れコールバックテスト
- [ ] `Timer.tsx` 実装
- [ ] テスト実行確認

---

## Phase 9: User Story 8 - 投票フェーズ (P2) 🧪

> **依存関係**: Phase 8完了
> **AC**: AS-009

### 9.1 VotingPhaseコンポーネント 🧪

**ファイル**: `components/game/VotingPhase.tsx`, `components/game/VotingPhase.test.tsx`

#### 9.1.1 テスト作成

- [ ] `VotingPhase.test.tsx` ファイル作成
- [ ] タイマー表示テスト (60秒)
- [ ] 投票対象プレイヤー一覧表示テスト
- [ ] 自分は投票対象外テスト
- [ ] VOTE_INSIDER送信テスト
- [ ] 投票完了表示テスト
- [ ] 二重投票不可テスト

#### 9.1.2 実装

- [ ] `VotingPhase.tsx` ファイル作成
- [ ] プレイヤー選択UI実装
- [ ] 投票ボタン実装
- [ ] 投票完了状態表示実装
- [ ] テスト実行・70%+カバレッジ確認

---

## Phase 10: User Story 9 - ゲーム結果表示 (P2) 🧪

> **依存関係**: Phase 9完了
> **AC**: AS-010

### 10.1 ResultScreenコンポーネント 🧪

**ファイル**: `components/game/ResultScreen.tsx`, `components/game/ResultScreen.test.tsx`

#### 10.1.1 テスト作成

- [ ] `ResultScreen.test.tsx` ファイル作成
- [ ] 勝利チーム表示テスト (市民/インサイダー)
- [ ] インサイダー公開テスト
- [ ] 投票結果表示テスト
- [ ] 正解表示テスト
- [ ] 再戦ボタンテスト (ホストのみ)
- [ ] ロビーに戻るボタンテスト

#### 10.1.2 実装

- [ ] `ResultScreen.tsx` ファイル作成
- [ ] 結果表示UI実装
- [ ] 投票結果可視化実装
- [ ] 再戦ボタン実装
- [ ] ロビーボタン実装
- [ ] テスト実行・70%+カバレッジ確認

---

## Phase 11: User Story 10 - エラーハンドリング (P3) 🧪

> **依存関係**: Phase 10完了
> **AC**: AS-011

### 11.1 エラーハンドリング強化

- [ ] 全エラーコードのハンドラ実装確認
- [ ] エラーメッセージ表示コンポーネント実装
- [ ] トースト通知実装
- [ ] 接続エラー時のリトライUI実装
- [ ] テスト実行確認

### 11.2 オフライン対応

- [ ] 切断検知テスト
- [ ] 再接続ロジックテスト
- [ ] オフライン表示UI実装
- [ ] 再接続ボタン実装

### 11.3 Edge Cases テスト 🧪

> **参照**: spec.md Edge Cases

#### 11.3.1 複数タブ・セッション管理

- [ ] 複数タブ同時接続時の挙動テスト
- [ ] 同一ユーザーの重複接続検出テスト
- [ ] ブラウザクローズ後の再参加処理テスト
- [ ] セッションID復元テスト

#### 11.3.2 入力サニタイズ

- [ ] 特殊文字（絵文字）入力テスト
- [ ] HTMLタグ入力のエスケープテスト
- [ ] スクリプトインジェクション防止テスト
- [ ] 極端に長い入力の切り詰めテスト

#### 11.3.3 異常系メッセージ処理

- [ ] 不正なJSONフォーマット受信テスト
- [ ] 未知のメッセージタイプ受信テスト
- [ ] 必須フィールド欠落メッセージテスト
- [ ] 型不一致メッセージテスト

---

## Phase 12: E2Eテスト

> **依存関係**: Phase 11完了

### 12.1 名前設定E2E

**ファイル**: `e2e/name-setting.spec.ts`

- [ ] 有効な名前入力→ロビー遷移テスト
- [ ] 空名前エラーテスト
- [ ] 長すぎる名前エラーテスト

### 12.2 ロビーE2E

**ファイル**: `e2e/lobby.spec.ts`

- [ ] ルーム一覧表示テスト
- [ ] ルーム作成テスト
- [ ] ルーム参加テスト

### 12.3 ゲームフローE2E

**ファイル**: `e2e/game-flow.spec.ts`

- [ ] ゲーム開始→役職表示テスト
- [ ] 質問→回答フローテスト
- [ ] 投票→結果表示テスト
- [ ] 再戦テスト

---

## Phase 13: 仕上げ

### 13.1 カバレッジ確認

- [ ] `npm run test:ci` 実行
- [ ] handlers.ts: 100% 確認
- [ ] stores/*.ts: 90%+ 確認
- [ ] hooks/*.ts: 80%+ 確認
- [ ] components/**/*.tsx: 70%+ 確認

### 13.2 コード品質

- [ ] `npm run lint` 実行・エラー修正
- [ ] 型エラー解消 (`npm run build`)
- [ ] 不要なconsole.log削除

### 13.3 ドキュメント

- [ ] README.md更新
- [ ] コンポーネントJSDoc追加

### 13.4 デプロイ準備

- [ ] 環境変数確認 (`NEXT_PUBLIC_WS_URL`)
- [ ] Cloudflare Pagesビルド確認 (`npm run pages:build`)
- [ ] プレビューデプロイ (`npm run pages:preview`)

---

## 依存関係図

```
Phase 1 (Setup)
    ↓
Phase 2 (基盤: handlers, stores, client, hooks)
    ↓
Phase 3 (US2: ニックネーム設定)
    ↓
Phase 4 (US3: ルーム一覧・作成・参加)
    ↓
Phase 5 (US4: チャット)
    ↓
Phase 6 (US5: 待機室)
    ↓
Phase 7 (US6: 役職割り当て + GameStore)
    ↓
Phase 8 (US7: 質問フェーズ)
    ↓
Phase 9 (US8: 投票フェーズ)
    ↓
Phase 10 (US9: 結果表示)
    ↓
Phase 11 (US10: エラーハンドリング)
    ↓
Phase 12 (E2E)
    ↓
Phase 13 (仕上げ)
```

---

## 進捗サマリー

| Phase | 内容 | タスク数 | 完了 | 進捗 |
|-------|------|---------|------|------|
| 1 | セットアップ | 11 | 0 | 0% |
| 2 | 基盤実装 | 47 | 0 | 0% |
| 3 | ニックネーム設定 | 10 | 0 | 0% |
| 4 | ルーム管理 | 28 | 0 | 0% |
| 5 | チャット | 17 | 0 | 0% |
| 6 | 待機室 | 10 | 0 | 0% |
| 7 | 役職割り当て | 18 | 0 | 0% |
| 8 | 質問フェーズ | 16 | 0 | 0% |
| 9 | 投票フェーズ | 10 | 0 | 0% |
| 10 | 結果表示 | 10 | 0 | 0% |
| 11 | エラーハンドリング | 20 | 0 | 0% |
| 12 | E2E | 9 | 0 | 0% |
| 13 | 仕上げ | 10 | 0 | 0% |
| **合計** | | **216** | **0** | **0%** |
