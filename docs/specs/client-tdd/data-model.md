# Data Model: クライアントサイドTDD開発

**Date**: 2025-12-08
**Status**: Complete

## エンティティ定義

### 1. Connection State（接続状態）

WebSocket接続の状態を管理する。

```typescript
interface ConnectionState {
  status: ConnectionStatus
  sessionId: string | null
  error: string | null
  reconnectAttempts: number
}

type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'error'
```

**バリデーション:**
- `reconnectAttempts` は 0-5 の範囲
- `error` は `status === 'error'` の時のみ設定

**状態遷移:**
```
disconnected → connecting → connected
                    ↓
                  error → disconnected (retry)
```

---

### 2. User State（ユーザー状態）

ログインユーザーの情報を管理する。

```typescript
interface UserState {
  nickName: string | null
  isNameSet: boolean
}
```

**バリデーション:**
- `nickName` は 1-20 文字
- `isNameSet` は `NAME_SET` 受信後に `true`

---

### 3. Player（プレイヤー）

ルーム内のプレイヤー情報。

```typescript
interface Player {
  playerId: string
  nickName: string
  isHost: boolean
}

interface GamePlayer extends Player {
  role: Role
  hasVoted: boolean
}

type Role = 'INSIDER' | 'CITIZEN' | 'NONE'
```

**バリデーション:**
- `playerId` は UUID 形式
- `nickName` は 1-20 文字
- ルーム内で `isHost: true` は 1 人のみ

---

### 4. Room（ルーム）

ゲームルームの情報。

```typescript
interface Room {
  roomId: string
  roomName: string
  category: Category
  hostName: string
  playerCount: number
  currentCount: number
}

type Category = string  // カスタムカテゴリ対応（デフォルト: '動物', '食べ物', '日用品', '場所'）
```

**バリデーション:**
- `roomId` は UUID 形式
- `roomName` は 1-50 文字
- `category` は 1-50 文字（空文字不可）
- `playerCount` は 4（固定）
- `currentCount` は 0-4

---

### 5. Room State（ルーム状態）

現在参加中のルーム情報を管理する。

```typescript
interface RoomState {
  currentRoom: Room | null
  rooms: Room[]
  players: Player[]
  isHost: boolean
}
```

**状態遷移:**
```
null (ロビー) → Room (参加中) → null (退出)
```

---

### 6. Game State（ゲーム状態）

ゲーム進行の状態を管理する。

```typescript
interface GameState {
  phase: GamePhase
  myRole: Role
  topic: string | null  // インサイダーのみ
  timeRemaining: number
  qaMessages: QAMessage[]
  correctAnswer: string | null
  votablePlayers: Player[]
  myVote: string | null
  votes: Record<string, string[]>  // 被投票者ID → 投票者ID[]
  result: GameResult | null
}

type GamePhase =
  | 'WAITING'
  | 'ROLE_ASSIGNING'
  | 'QUESTIONING'
  | 'VOTING'
  | 'RESULTS'

interface GameResult {
  insiderCaught: boolean
  winnerTeam: 'INSIDER' | 'CITIZEN'
  insiderNickName: string
  insiderId: string
  reason: GameEndReason
}

type GameEndReason = 'VOTING_COMPLETED' | 'TIME_LIMIT' | 'VOTING_TIMEOUT'
```

**バリデーション:**
- `topic` は `myRole === 'INSIDER'` の時のみ設定
- `timeRemaining` は 0 以上
- `QUESTIONING` フェーズは 180 秒
- `VOTING` フェーズは 60 秒

**状態遷移:**
```
WAITING → ROLE_ASSIGNING → QUESTIONING → VOTING → RESULTS
                                ↓ (時間切れ)
                              RESULTS
```

---

### 7. Q&A Message（質問・回答メッセージ）

LLMへの質問と回答を管理する。

```typescript
interface QAMessage {
  id: string
  type: 'question' | 'answer' | 'result'
  playerName: string | null  // 'answer' の場合は null
  content: string
  timestamp: number
}
```

**バリデーション:**
- `id` はユニーク（UUID または連番）
- `type: 'question'` の場合、`playerName` は必須
- `type: 'answer'` の場合、`content` は 'はい' | 'いいえ' | 'わかりません'
- `type: 'result'` の場合、`content` は正解・不正解の情報

---

### 8. Player Chat Message（プレイヤーチャット）

プレイヤー間のチャットメッセージを管理する。Q&Aとは分離。

```typescript
interface PlayerChatMessage {
  id: string
  nickName: string
  message: string
  timestamp: number
}
```

**バリデーション:**
- `id` はユニーク
- `message` は 1 文字以上（空メッセージ不可）
- `nickName` は 1-20 文字

---

### 9. Chat State（チャット状態）

プレイヤー間チャットの状態を管理する。

```typescript
interface ChatState {
  messages: PlayerChatMessage[]
}
```

**バリデーション:**
- ルーム退出時、またはゲーム再開時にメッセージをクリア

---

## 関係図

```
┌─────────────────────────────────────────────────────────────┐
│                     ConnectionState                          │
│  status, sessionId, error, reconnectAttempts                │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                        UserState                             │
│              nickName, isNameSet                            │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                        RoomState                             │
│     currentRoom, rooms[], players[], isHost                 │
│                                                              │
│  ┌──────────────┐    ┌──────────────┐                       │
│  │    Room      │    │   Player     │                       │
│  │ roomId       │    │ playerId     │                       │
│  │ roomName     │    │ nickName     │                       │
│  │ category     │    │ isHost       │                       │
│  │ playerCount  │    └──────────────┘                       │
│  └──────────────┘                                           │
└─────────────────────────────────────────────────────────────┘
                              │
           ┌──────────────────┴──────────────────┐
           ▼                                      ▼
┌─────────────────────────┐          ┌─────────────────────────┐
│       GameState         │          │       ChatState         │
│ phase, myRole, topic    │          │ messages[]              │
│ timeRemaining           │          │                         │
│ qaMessages[]            │          │ ┌───────────────────┐   │
│ votes, result           │          │ │PlayerChatMessage  │   │
│                         │          │ │ nickName, message │   │
│ ┌─────────────────┐     │          │ │ timestamp         │   │
│ │   QAMessage     │     │          │ └───────────────────┘   │
│ │ type, content   │     │          └─────────────────────────┘
│ │ playerName      │     │
│ └─────────────────┘     │
└─────────────────────────┘
```

## Zustand Store 構成

| Store | 管理対象 | ファイル |
|-------|---------|---------|
| connectionStore | ConnectionState | `stores/connectionStore.ts` |
| userStore | UserState | `stores/userStore.ts` |
| roomStore | RoomState | `stores/roomStore.ts` |
| gameStore | GameState | `stores/gameStore.ts` |
| chatStore | ChatState | `stores/chatStore.ts` |
