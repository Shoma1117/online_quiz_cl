# Quickstart: クライアントサイドTDD開発

**Date**: 2025-12-08

## 前提条件

- Node.js 20.x 以上
- npm 10.x 以上
- WebSocketサーバー（開発時は `ws://localhost:8080`）

## セットアップ

```bash
# リポジトリのルートから
cd client

# 依存関係のインストール
npm install
```

## 開発コマンド

```bash
# 開発サーバー起動
npm run dev

# ユニットテスト（watchモード）
npm run test

# ユニットテスト（CI、カバレッジ付き）
npm run test:ci

# E2Eテスト
npm run e2e

# Lint
npm run lint

# ビルド
npm run build
```

## TDD開発フロー

### 1. テストを書く（Red）

```typescript
// handlers.test.ts
describe('handleNameSet', () => {
  it('NAME_SET メッセージで isNameSet を true にする', () => {
    const state = { isNameSet: false, nickName: null }
    const message = { type: 'NAME_SET', nickName: 'テスト' }

    const result = handleNameSet(state, message)

    expect(result.isNameSet).toBe(true)
    expect(result.nickName).toBe('テスト')
  })
})
```

### 2. テストを実行して失敗を確認

```bash
npm run test
# ✗ handleNameSet is not defined
```

### 3. 実装を書く（Green）

```typescript
// handlers.ts
export function handleNameSet(state, message) {
  return {
    ...state,
    isNameSet: true,
    nickName: message.nickName
  }
}
```

### 4. テストが通ることを確認

```bash
npm run test
# ✓ NAME_SET メッセージで isNameSet を true にする
```

### 5. リファクタリング（Refactor）

必要に応じてコードを整理し、テストが通り続けることを確認。

## ディレクトリ構造

```
client/src/
├── lib/websocket/
│   ├── handlers.ts          # ← 最初に実装（純粋関数）
│   └── handlers.test.ts     # ← 最初にテストを書く
├── stores/
│   ├── connectionStore.ts   # ← 次に実装
│   └── connectionStore.test.ts
└── ...
```

## テストファイルの命名規則

- ユニットテスト: `*.test.ts` / `*.test.tsx`
- E2Eテスト: `e2e/*.spec.ts`

## カバレッジ目標

| ファイル | 目標 |
|---------|------|
| lib/websocket/handlers.ts | 100% |
| stores/*.ts | 90%+ |
| hooks/*.ts | 80%+ |
| components/**/*.tsx | 70%+ |

## WebSocketサーバー接続

### 環境変数

```bash
# .env.local
NEXT_PUBLIC_WS_URL=ws://localhost:8080
```

### 本番環境

```bash
# Cloudflare Pages環境変数
NEXT_PUBLIC_WS_URL=wss://api.min-sider.com
```

## mock-socket の使用例

```typescript
import { Server } from 'mock-socket'

describe('WebSocket接続', () => {
  let mockServer: Server

  beforeEach(() => {
    mockServer = new Server('ws://localhost:8080')
  })

  afterEach(() => {
    mockServer.close()
  })

  it('接続成功時にNAME_SETを送信できる', (done) => {
    mockServer.on('connection', (socket) => {
      socket.on('message', (data) => {
        const msg = JSON.parse(data as string)
        expect(msg.type).toBe('SET_NAME')
        done()
      })
    })

    // WebSocketクライアントを接続
    const ws = new WebSocket('ws://localhost:8080')
    ws.onopen = () => {
      ws.send(JSON.stringify({ type: 'SET_NAME', nickName: 'test' }))
    }
  })
})
```

## 実装順序チェックリスト

### Layer 1: 基盤

- [ ] `lib/websocket/handlers.ts` + テスト
- [ ] `stores/connectionStore.ts` + テスト
- [ ] `stores/userStore.ts` + テスト
- [ ] `lib/websocket/client.ts` + テスト
- [ ] `hooks/useWebSocket.ts` + テスト

### Layer 2: ルーム管理

- [ ] `stores/roomStore.ts` + テスト
- [ ] `stores/chatStore.ts` + テスト
- [ ] `components/lobby/RoomList.tsx` + テスト
- [ ] `components/lobby/CreateRoomModal.tsx` + テスト

### Layer 3: ゲームロジック

- [ ] `stores/gameStore.ts` + テスト
- [ ] `components/game/WaitingRoom.tsx` + テスト
- [ ] `components/game/RoleReveal.tsx` + テスト
- [ ] `components/game/QuestionPhase.tsx` + テスト
- [ ] `components/game/VotingPhase.tsx` + テスト
- [ ] `components/game/ResultScreen.tsx` + テスト

### Layer 4: E2E

- [ ] `e2e/name-setting.spec.ts`
- [ ] `e2e/lobby.spec.ts`
- [ ] `e2e/game-flow.spec.ts`

## トラブルシューティング

### テストが失敗する場合

```bash
# テストキャッシュをクリア
npm run test -- --clearCache

# 特定のテストファイルのみ実行
npm run test -- handlers.test.ts
```

### WebSocket接続エラー

1. サーバーが起動しているか確認
2. `NEXT_PUBLIC_WS_URL` が正しいか確認
3. CORSエラーの場合はサーバー側の設定を確認

### カバレッジレポート

```bash
npm run test:ci
# coverage/index.html をブラウザで開く
```
