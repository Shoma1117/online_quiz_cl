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

> **設計原則**: akfm「Next.jsの考え方」準拠（Container/Presentational, _containers/コロケーション）

- [ ] `client/src/lib/websocket/` ディレクトリ作成
- [ ] `client/src/stores/` ディレクトリ作成
- [ ] `client/src/hooks/` ディレクトリ作成
- [ ] `client/src/types/` ディレクトリ作成
- [ ] `client/src/components/providers/` ディレクトリ作成（Client Boundary集約）
- [ ] `client/src/components/shared/` ディレクトリ作成（共有コンポーネント）
- [ ] `client/src/app/_containers/` ディレクトリ作成（名前入力フォーム用）
- [ ] `client/src/app/lobby/_containers/` ディレクトリ作成（ロビー用）
- [ ] `client/src/app/room/[roomId]/_containers/` ディレクトリ作成（ゲーム用）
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

### 2.6 WebSocketProvider (US1: P1) 🧪

> **設計原則**: Compositionパターン - Client ComponentsのchildrenにServer Componentsを渡す

**ファイル**: `components/providers/websocket-provider.tsx`, `components/providers/websocket-provider.test.tsx`

#### 2.6.1 テスト作成

- [ ] `websocket-provider.test.tsx` ファイル作成
- [ ] Provider内でuseWebSocket利用可能テスト
- [ ] 子コンポーネントへのコンテキスト提供テスト
- [ ] 接続状態の伝播テスト

#### 2.6.2 実装

- [ ] `websocket-provider.tsx` ファイル作成（"use client"）
- [ ] WebSocket接続の初期化
- [ ] useWebSocket統合
- [ ] layout.tsxでの使用（Compositionパターン）
- [ ] テスト実行確認

---

## Phase 3: User Story 2 - ニックネーム設定 (P1) 🧪

> **依存関係**: Phase 2完了
> **AC**: AS-001
> **設計原則**: Container/Presentational分離（`app/_containers/name-form/`）

### 3.1 名前入力フォーム Presentational テスト 🧪

**ファイル**: `app/_containers/name-form/presentational.test.tsx`

- [ ] 名前入力フィールド表示テスト
- [ ] 送信ボタン表示テスト
- [ ] `onSubmit` コールバック呼び出しテスト
- [ ] エラーメッセージ表示テスト（props経由）
- [ ] ローディング状態表示テスト（props経由）

### 3.2 名前入力フォーム Presentational 実装

**ファイル**: `app/_containers/name-form/presentational.tsx`

- [ ] `NameFormPresentation` コンポーネント作成
- [ ] Props型定義（value, error, isLoading, onChange, onSubmit）
- [ ] フォームUI実装（shadcn/ui使用）
- [ ] テスト実行・80%+カバレッジ確認

### 3.3 名前入力フォーム Container テスト 🧪

**ファイル**: `app/_containers/name-form/container.test.tsx`

- [ ] UserStore連携テスト
- [ ] バリデーション（空入力、21文字以上）テスト
- [ ] SET_NAME送信テスト
- [ ] NAME_SET受信後のロビー遷移テスト

### 3.4 名前入力フォーム Container 実装

**ファイル**: `app/_containers/name-form/container.tsx`

- [ ] `NameFormContainer` コンポーネント作成（"use client"）
- [ ] useUserStore統合
- [ ] useWebSocket統合
- [ ] バリデーションロジック実装
- [ ] ルーティング実装（`/lobby`へ遷移）
- [ ] `index.ts` でre-export

### 3.5 名前入力ページ統合

**ファイル**: `app/page.tsx`

- [ ] Server Componentとして維持
- [ ] `NameFormContainer` をインポート・配置
- [ ] テスト実行・70%+カバレッジ確認

---

## Phase 4: User Story 3 - ルーム一覧・作成・参加 (P1) 🧪

> **依存関係**: Phase 3完了
> **AC**: AS-002, AS-003, AS-004
> **設計原則**: Container/Presentational分離（`app/lobby/_containers/`）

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

### 4.2 ロビー画面

**ファイル**: `app/lobby/page.tsx`

- [ ] Server Componentとして実装
- [ ] RoomListContainer、CreateRoomModalContainerをインポート
- [ ] GET_ROOM_LIST自動送信はContainerで処理

### 4.3 RoomList Presentational 🧪

**ファイル**: `app/lobby/_containers/room-list/presentational.tsx`, `presentational.test.tsx`

#### 4.3.1 テスト作成

- [ ] `presentational.test.tsx` ファイル作成
- [ ] ルーム一覧表示テスト（props: rooms）
- [ ] 空リスト表示テスト
- [ ] ルームカード情報表示テスト（名前、カテゴリ、参加人数）
- [ ] 満員ルームスタイルテスト
- [ ] `onJoin` コールバック呼び出しテスト

#### 4.3.2 実装

- [ ] `RoomListPresentation` コンポーネント作成
- [ ] Props型定義（rooms, onJoin, isLoading）
- [ ] ルームカードUI実装
- [ ] テスト実行・80%+カバレッジ確認

### 4.4 RoomList Container 🧪

**ファイル**: `app/lobby/_containers/room-list/container.tsx`, `container.test.tsx`

#### 4.4.1 テスト作成

- [ ] `container.test.tsx` ファイル作成
- [ ] RoomStore連携テスト
- [ ] JOIN_ROOM送信テスト
- [ ] GET_ROOM_LIST送信テスト

#### 4.4.2 実装

- [ ] `RoomListContainer` コンポーネント作成（"use client"）
- [ ] useRoomStore統合
- [ ] useWebSocket統合
- [ ] `index.ts` でre-export
- [ ] テスト実行・70%+カバレッジ確認

### 4.5 CreateRoomModal Presentational 🧪

**ファイル**: `app/lobby/_containers/create-room-modal/presentational.tsx`, `presentational.test.tsx`

#### 4.5.1 テスト作成

- [ ] `presentational.test.tsx` ファイル作成
- [ ] モーダル表示/非表示テスト（props: isOpen）
- [ ] ルーム名入力フィールド表示テスト
- [ ] カテゴリ選択フィールド表示テスト
- [ ] 送信ボタン表示テスト
- [ ] エラーメッセージ表示テスト（props: error）
- [ ] `onSubmit` コールバック呼び出しテスト
- [ ] `onClose` コールバック呼び出しテスト

#### 4.5.2 実装

- [ ] `CreateRoomModalPresentation` コンポーネント作成
- [ ] Props型定義（isOpen, error, isLoading, onSubmit, onClose）
- [ ] モーダルUI実装（shadcn/ui Dialog使用）
- [ ] フォームUI実装
- [ ] テスト実行・80%+カバレッジ確認

### 4.6 CreateRoomModal Container 🧪

**ファイル**: `app/lobby/_containers/create-room-modal/container.tsx`, `container.test.tsx`

#### 4.6.1 テスト作成

- [ ] `container.test.tsx` ファイル作成
- [ ] CREATE_ROOM送信テスト
- [ ] バリデーションテスト（空のルーム名）
- [ ] モーダル状態管理テスト

#### 4.6.2 実装

- [ ] `CreateRoomModalContainer` コンポーネント作成（"use client"）
- [ ] useWebSocket統合
- [ ] バリデーションロジック実装
- [ ] `index.ts` でre-export
- [ ] テスト実行・70%+カバレッジ確認

---

## Phase 5: User Story 4 - プレイヤー間チャット (P2) 🧪

> **依存関係**: Phase 4完了
> **AC**: AS-005
> **設計原則**: Container/Presentational分離（`components/shared/chat-panel/`）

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
- [ ] `useChatStore` Zustand store作成
- [ ] アクション実装
- [ ] テスト実行・90%+カバレッジ確認

### 5.2 ChatPanel Presentational 🧪

**ファイル**: `components/shared/chat-panel/presentational.tsx`, `presentational.test.tsx`

#### 5.2.1 テスト作成

- [ ] `presentational.test.tsx` ファイル作成
- [ ] メッセージ一覧表示テスト（props: messages）
- [ ] 空メッセージ一覧表示テスト
- [ ] 入力フォーム表示テスト
- [ ] 自分のメッセージスタイル区別テスト（props: currentUserNickName）
- [ ] `onSend` コールバック呼び出しテスト
- [ ] 空メッセージ送信不可テスト

#### 5.2.2 実装

- [ ] `ChatPanelPresentation` コンポーネント作成
- [ ] Props型定義（messages, currentUserNickName, onSend, isLoading）
- [ ] メッセージリストUI実装
- [ ] 入力フォームUI実装
- [ ] 自動スクロール実装
- [ ] テスト実行・80%+カバレッジ確認

### 5.3 ChatPanel Container 🧪

**ファイル**: `components/shared/chat-panel/container.tsx`, `container.test.tsx`

#### 5.3.1 テスト作成

- [ ] `container.test.tsx` ファイル作成
- [ ] ChatStore連携テスト
- [ ] UserStore連携テスト（currentUserNickName取得）
- [ ] `chat`メッセージ送信テスト
- [ ] Q&Aエリアとの分離テスト (AS-005-3)

#### 5.3.2 実装

- [ ] `ChatPanelContainer` コンポーネント作成（"use client"）
- [ ] useChatStore統合
- [ ] useUserStore統合
- [ ] useWebSocket統合
- [ ] `index.ts` でre-export
- [ ] テスト実行・70%+カバレッジ確認

### 5.4 チャット表示制御テスト 🧪

- [ ] ロビー画面でChatPanel非表示テスト (AS-005-6)
- [ ] ルーム参加後にChatPanel表示テスト
- [ ] 全フェーズ（WAITING/QUESTIONING/VOTING/RESULTS）でチャット可能テスト

---

## Phase 6: User Story 5 - 待機室・ゲーム開始 (P2) 🧪

> **依存関係**: Phase 5完了
> **AC**: AS-006
> **設計原則**: Container/Presentational分離（`app/room/[roomId]/_containers/waiting-room/`）

### 6.1 WaitingRoom Presentational 🧪

**ファイル**: `app/room/[roomId]/_containers/waiting-room/presentational.tsx`, `presentational.test.tsx`

#### 6.1.1 テスト作成

- [ ] `presentational.test.tsx` ファイル作成
- [ ] プレイヤー一覧表示テスト（props: players）
- [ ] ホストマーク表示テスト（props: players[].isHost）
- [ ] ゲーム開始ボタン表示テスト（props: isHost=true）
- [ ] ゲーム開始ボタン非表示テスト（props: isHost=false）
- [ ] ゲーム開始ボタン非活性テスト（props: canStart=false）
- [ ] 退出ボタン表示テスト
- [ ] `onStartGame` コールバック呼び出しテスト
- [ ] `onLeave` コールバック呼び出しテスト

#### 6.1.2 実装

- [ ] `WaitingRoomPresentation` コンポーネント作成
- [ ] Props型定義（players, isHost, canStart, onStartGame, onLeave）
- [ ] プレイヤーリストUI実装
- [ ] ホスト専用UI実装
- [ ] ゲーム開始ボタン実装
- [ ] 退出ボタン実装
- [ ] テスト実行・80%+カバレッジ確認

### 6.2 WaitingRoom Container 🧪

**ファイル**: `app/room/[roomId]/_containers/waiting-room/container.tsx`, `container.test.tsx`

#### 6.2.1 テスト作成

- [ ] `container.test.tsx` ファイル作成
- [ ] RoomStore連携テスト
- [ ] START_GAME送信テスト
- [ ] LEAVE_ROOM送信テスト
- [ ] canStart計算テスト（3人以上で有効）

#### 6.2.2 実装

- [ ] `WaitingRoomContainer` コンポーネント作成（"use client"）
- [ ] useRoomStore統合
- [ ] useWebSocket統合
- [ ] canStartロジック実装
- [ ] `index.ts` でre-export
- [ ] テスト実行・70%+カバレッジ確認

### 6.3 ルームページ

**ファイル**: `app/room/[roomId]/page.tsx`

- [ ] Server Componentとして実装
- [ ] フェーズに応じたContainer切り替え実装
- [ ] ChatPanelContainer統合
- [ ] テスト実行確認

---

## Phase 7: User Story 6 - 役職割り当て表示 (P2) 🧪

> **依存関係**: Phase 6完了
> **AC**: AS-007
> **設計原則**: Container/Presentational分離（`app/room/[roomId]/_containers/role-reveal/`）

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

### 7.2 RoleReveal Presentational 🧪

**ファイル**: `app/room/[roomId]/_containers/role-reveal/presentational.tsx`, `presentational.test.tsx`

#### 7.2.1 テスト作成

- [ ] `presentational.test.tsx` ファイル作成
- [ ] 市民役職表示テスト（props: role="CITIZEN"）
- [ ] インサイダー役職表示テスト（props: role="INSIDER"）
- [ ] お題表示テスト（props: topic、インサイダーのみ）
- [ ] お題非表示テスト（props: topic=undefined、市民の場合）
- [ ] `onConfirm` コールバック呼び出しテスト

#### 7.2.2 実装

- [ ] `RoleRevealPresentation` コンポーネント作成
- [ ] Props型定義（role, topic, onConfirm）
- [ ] 役職表示UI実装
- [ ] お題表示UI実装（インサイダーのみ）
- [ ] アニメーション実装
- [ ] テスト実行・80%+カバレッジ確認

### 7.3 RoleReveal Container 🧪

**ファイル**: `app/room/[roomId]/_containers/role-reveal/container.tsx`, `container.test.tsx`

#### 7.3.1 テスト作成

- [ ] `container.test.tsx` ファイル作成
- [ ] GameStore連携テスト（role, topic取得）
- [ ] 確認ボタン押下後の状態更新テスト

#### 7.3.2 実装

- [ ] `RoleRevealContainer` コンポーネント作成（"use client"）
- [ ] useGameStore統合
- [ ] `index.ts` でre-export
- [ ] テスト実行・70%+カバレッジ確認

---

## Phase 8: User Story 7 - 質問フェーズ (P2) 🧪

> **依存関係**: Phase 7完了
> **AC**: AS-008
> **設計原則**: Container/Presentational分離（`app/room/[roomId]/_containers/question-phase/`, `components/shared/timer/`）

### 8.1 Timer Presentational 🧪

**ファイル**: `components/shared/timer/presentational.tsx`, `presentational.test.tsx`

#### 8.1.1 テスト作成

- [ ] `presentational.test.tsx` ファイル作成
- [ ] カウントダウン表示テスト（props: timeRemaining）
- [ ] 残り30秒警告スタイルテスト（props: timeRemaining <= 30）
- [ ] 残り10秒緊急スタイルテスト（props: timeRemaining <= 10）
- [ ] 時間フォーマット表示テスト（MM:SS形式）

#### 8.1.2 実装

- [ ] `TimerPresentation` コンポーネント作成
- [ ] Props型定義（timeRemaining, warningThreshold, urgentThreshold）
- [ ] カウントダウン表示UI実装
- [ ] 警告・緊急スタイル実装
- [ ] テスト実行・80%+カバレッジ確認

### 8.2 Timer Container 🧪

**ファイル**: `components/shared/timer/container.tsx`, `container.test.tsx`

#### 8.2.1 テスト作成

- [ ] `container.test.tsx` ファイル作成
- [ ] GameStore連携テスト（timeRemaining取得）
- [ ] カウントダウンロジックテスト
- [ ] `onTimeUp` コールバック呼び出しテスト

#### 8.2.2 実装

- [ ] `TimerContainer` コンポーネント作成（"use client"）
- [ ] useGameStore統合
- [ ] useEffect でカウントダウン実装
- [ ] `index.ts` でre-export
- [ ] テスト実行・70%+カバレッジ確認

### 8.3 QuestionPhase Presentational 🧪

**ファイル**: `app/room/[roomId]/_containers/question-phase/presentational.tsx`, `presentational.test.tsx`

#### 8.3.1 テスト作成

- [ ] `presentational.test.tsx` ファイル作成
- [ ] Q&Aメッセージ一覧表示テスト（props: qaMessages）
- [ ] 質問入力フォーム表示テスト
- [ ] 回答入力フォーム表示テスト
- [ ] 正解/不正解フィードバック表示テスト（props: lastAnswerResult）
- [ ] `onAskQuestion` コールバック呼び出しテスト
- [ ] `onSubmitAnswer` コールバック呼び出しテスト

#### 8.3.2 実装

- [ ] `QuestionPhasePresentation` コンポーネント作成
- [ ] Props型定義（qaMessages, lastAnswerResult, onAskQuestion, onSubmitAnswer）
- [ ] Q&Aメッセージリストを実装
- [ ] 質問入力フォーム実装
- [ ] 回答入力フォーム実装
- [ ] テスト実行・80%+カバレッジ確認

### 8.4 QuestionPhase Container 🧪

**ファイル**: `app/room/[roomId]/_containers/question-phase/container.tsx`, `container.test.tsx`

#### 8.4.1 テスト作成

- [ ] `container.test.tsx` ファイル作成
- [ ] GameStore連携テスト（qaMessages取得）
- [ ] ASK_QUESTION送信テスト
- [ ] SUBMIT_ANSWER送信テスト
- [ ] LLM_ANSWER受信・Store更新テスト
- [ ] ANSWER_RESULT受信・Store更新テスト

#### 8.4.2 実装

- [ ] `QuestionPhaseContainer` コンポーネント作成（"use client"）
- [ ] useGameStore統合
- [ ] useWebSocket統合
- [ ] TimerContainer統合
- [ ] `index.ts` でre-export
- [ ] テスト実行・70%+カバレッジ確認

---

## Phase 9: User Story 8 - 投票フェーズ (P2) 🧪

> **依存関係**: Phase 8完了
> **AC**: AS-009
> **設計原則**: Container/Presentational分離（`app/room/[roomId]/_containers/voting-phase/`）

### 9.1 VotingPhase Presentational 🧪

**ファイル**: `app/room/[roomId]/_containers/voting-phase/presentational.tsx`, `presentational.test.tsx`

#### 9.1.1 テスト作成

- [ ] `presentational.test.tsx` ファイル作成
- [ ] 投票対象プレイヤー一覧表示テスト（props: votablePlayers）
- [ ] 自分が除外されていることテスト（props経由で自分以外のプレイヤーのみ）
- [ ] 投票済み状態表示テスト（props: hasVoted=true）
- [ ] 投票済み時は選択不可テスト
- [ ] `onVote` コールバック呼び出しテスト

#### 9.1.2 実装

- [ ] `VotingPhasePresentation` コンポーネント作成
- [ ] Props型定義（votablePlayers, hasVoted, onVote）
- [ ] プレイヤー選択UI実装
- [ ] 投票ボタン実装
- [ ] 投票完了状態表示実装
- [ ] テスト実行・80%+カバレッジ確認

### 9.2 VotingPhase Container 🧪

**ファイル**: `app/room/[roomId]/_containers/voting-phase/container.tsx`, `container.test.tsx`

#### 9.2.1 テスト作成

- [ ] `container.test.tsx` ファイル作成
- [ ] GameStore連携テスト（votablePlayers, myVote取得）
- [ ] RoomStore連携テスト（players取得）
- [ ] UserStore連携テスト（自分除外用）
- [ ] VOTE_INSIDER送信テスト
- [ ] 二重投票防止テスト

#### 9.2.2 実装

- [ ] `VotingPhaseContainer` コンポーネント作成（"use client"）
- [ ] useGameStore統合
- [ ] useRoomStore統合
- [ ] useUserStore統合
- [ ] useWebSocket統合
- [ ] TimerContainer統合（60秒）
- [ ] `index.ts` でre-export
- [ ] テスト実行・70%+カバレッジ確認

---

## Phase 10: User Story 9 - ゲーム結果表示 (P2) 🧪

> **依存関係**: Phase 9完了
> **AC**: AS-010
> **設計原則**: Container/Presentational分離（`app/room/[roomId]/_containers/result-screen/`）

### 10.1 ResultScreen Presentational 🧪

**ファイル**: `app/room/[roomId]/_containers/result-screen/presentational.tsx`, `presentational.test.tsx`

#### 10.1.1 テスト作成

- [ ] `presentational.test.tsx` ファイル作成
- [ ] 勝利チーム表示テスト（props: winner="CITIZEN" or "INSIDER"）
- [ ] インサイダー公開テスト（props: insiderNickName）
- [ ] 投票結果表示テスト（props: votes）
- [ ] 正解表示テスト（props: correctAnswer）
- [ ] 再戦ボタン表示テスト（props: isHost=true）
- [ ] 再戦ボタン非表示テスト（props: isHost=false）
- [ ] ロビーに戻るボタン表示テスト
- [ ] `onRestart` コールバック呼び出しテスト
- [ ] `onLeave` コールバック呼び出しテスト

#### 10.1.2 実装

- [ ] `ResultScreenPresentation` コンポーネント作成
- [ ] Props型定義（winner, insiderNickName, votes, correctAnswer, isHost, onRestart, onLeave）
- [ ] 結果表示UI実装
- [ ] 投票結果可視化実装
- [ ] 再戦ボタン実装
- [ ] ロビーボタン実装
- [ ] テスト実行・80%+カバレッジ確認

### 10.2 ResultScreen Container 🧪

**ファイル**: `app/room/[roomId]/_containers/result-screen/container.tsx`, `container.test.tsx`

#### 10.2.1 テスト作成

- [ ] `container.test.tsx` ファイル作成
- [ ] GameStore連携テスト（result取得）
- [ ] RoomStore連携テスト（isHost取得）
- [ ] RESTART_GAME送信テスト
- [ ] LEAVE_ROOM送信テスト
- [ ] ロビー遷移テスト

#### 10.2.2 実装

- [ ] `ResultScreenContainer` コンポーネント作成（"use client"）
- [ ] useGameStore統合
- [ ] useRoomStore統合
- [ ] useWebSocket統合
- [ ] ルーティング実装（`/lobby`へ遷移）
- [ ] `index.ts` でre-export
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
| 1 | セットアップ | 14 | 0 | 0% |
| 2 | 基盤実装 | 55 | 0 | 0% |
| 3 | ニックネーム設定 | 15 | 0 | 0% |
| 4 | ルーム管理 | 35 | 0 | 0% |
| 5 | チャット | 22 | 0 | 0% |
| 6 | 待機室 | 21 | 0 | 0% |
| 7 | 役職割り当て | 26 | 0 | 0% |
| 8 | 質問フェーズ | 30 | 0 | 0% |
| 9 | 投票フェーズ | 18 | 0 | 0% |
| 10 | 結果表示 | 18 | 0 | 0% |
| 11 | エラーハンドリング | 20 | 0 | 0% |
| 12 | E2E | 9 | 0 | 0% |
| 13 | 仕上げ | 10 | 0 | 0% |
| **合計** | | **293** | **0** | **0%** |
