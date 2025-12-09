# Research: クライアントサイドTDD開発

**Date**: 2025-12-08
**Status**: Complete

## 調査項目

1. WebSocketテストのベストプラクティス
2. Zustand Storeのテストパターン
3. React Hook のテストパターン
4. Next.js App Routerコンポーネントのテスト
5. E2Eテスト戦略

---

## 1. WebSocketテストのベストプラクティス

### Decision: mock-socket を使用したWebSocketモック

### Rationale
- `mock-socket` はWebSocket APIを完全にモックし、サーバーなしでテスト可能
- 既にプロジェクトの依存関係にインストール済み（package.json確認済み）
- 接続・切断・メッセージ送受信を制御可能

### Alternatives Considered
| 選択肢 | 却下理由 |
|--------|---------|
| 実サーバー接続 | テストの独立性が失われる、CI環境で複雑 |
| jest-websocket-mock | Vitestとの互換性が限定的 |
| 手動モック | 実装コストが高く、APIカバレッジが不完全 |

### Implementation Pattern

```typescript
// handlers.test.ts - 純粋関数テスト（モック不要）
import { handleMessage } from './handlers'

describe('handleMessage', () => {
  it('NAME_SET メッセージを処理する', () => {
    const result = handleMessage({ type: 'NAME_SET' })
    expect(result.action).toBe('setNameConfirmed')
  })
})

// client.test.ts - WebSocketクライアントテスト
import { Server } from 'mock-socket'

describe('WebSocketClient', () => {
  let mockServer: Server

  beforeEach(() => {
    mockServer = new Server('ws://localhost:8080')
  })

  afterEach(() => {
    mockServer.close()
  })

  it('接続成功時にconnected状態になる', async () => {
    // ...
  })
})
```

---

## 2. Zustand Storeのテストパターン

### Decision: 直接Store関数をテスト + React Testing Libraryでフック統合テスト

### Rationale
- Zustand v5はvanilla storeとしてもテスト可能
- Store関数を直接インポートして状態遷移をテスト
- フックを使用するコンポーネントは統合テストでカバー

### Alternatives Considered
| 選択肢 | 却下理由 |
|--------|---------|
| Provider経由のみ | 単体テストが複雑になる |
| 状態スナップショット | 実装詳細に依存しすぎる |

### Implementation Pattern

```typescript
// connectionStore.test.ts
import { useConnectionStore } from './connectionStore'

describe('connectionStore', () => {
  beforeEach(() => {
    // 各テスト前にストアをリセット
    useConnectionStore.setState({
      status: 'disconnected',
      error: null
    })
  })

  it('connect() で status が connecting になる', () => {
    const { connect } = useConnectionStore.getState()
    connect()
    expect(useConnectionStore.getState().status).toBe('connecting')
  })

  it('setConnected() で status が connected になる', () => {
    const { setConnected } = useConnectionStore.getState()
    setConnected()
    expect(useConnectionStore.getState().status).toBe('connected')
  })
})
```

---

## 3. React Hookのテストパターン

### Decision: @testing-library/react の renderHook + act

### Rationale
- 公式推奨のテストパターン
- フックのライフサイクルを適切にテスト可能
- cleanup が自動で行われる

### Alternatives Considered
| 選択肢 | 却下理由 |
|--------|---------|
| enzyme | React 19非対応、メンテナンス終了 |
| 手動レンダリング | ボイラープレートが多い |

### Implementation Pattern

```typescript
// useWebSocket.test.ts
import { renderHook, act, waitFor } from '@testing-library/react'
import { Server } from 'mock-socket'
import { useWebSocket } from './useWebSocket'

describe('useWebSocket', () => {
  let mockServer: Server

  beforeEach(() => {
    mockServer = new Server('ws://localhost:8080')
  })

  afterEach(() => {
    mockServer.close()
  })

  it('接続時にisConnectedがtrueになる', async () => {
    const { result } = renderHook(() => useWebSocket())

    await waitFor(() => {
      expect(result.current.isConnected).toBe(true)
    })
  })

  it('send()でメッセージを送信できる', async () => {
    const receivedMessages: string[] = []
    mockServer.on('message', (msg) => receivedMessages.push(msg as string))

    const { result } = renderHook(() => useWebSocket())

    await waitFor(() => expect(result.current.isConnected).toBe(true))

    act(() => {
      result.current.send({ type: 'SET_NAME', nickName: 'test' })
    })

    expect(receivedMessages).toHaveLength(1)
  })
})
```

---

## 4. Next.js App Routerコンポーネントのテスト

### Decision: vitest + @testing-library/react でクライアントコンポーネントをテスト

### Rationale
- App Routerのページコンポーネントは主にServer Components
- クライアントコンポーネント（'use client'）を個別にテスト
- ページ全体のテストはE2Eに委譲

### Alternatives Considered
| 選択肢 | 却下理由 |
|--------|---------|
| Server Componentsの直接テスト | 実験的機能、安定性に欠ける |
| Next.jsテストモード | 設定が複雑、Vitestとの統合が難しい |

### Implementation Pattern

```typescript
// components/lobby/RoomList.test.tsx
import { render, screen, fireEvent } from '@testing-library/react'
import { RoomList } from './RoomList'

// Zustand storeをモック
vi.mock('@/stores/roomStore', () => ({
  useRoomStore: vi.fn(() => ({
    rooms: [
      { roomId: '1', roomName: 'テスト部屋', category: '動物', playerCount: 2 }
    ],
    joinRoom: vi.fn()
  }))
}))

describe('RoomList', () => {
  it('ルーム一覧を表示する', () => {
    render(<RoomList />)
    expect(screen.getByText('テスト部屋')).toBeInTheDocument()
  })

  it('ルームをクリックするとjoinRoomが呼ばれる', () => {
    const { useRoomStore } = vi.mocked(await import('@/stores/roomStore'))
    const joinRoom = vi.fn()
    useRoomStore.mockReturnValue({ rooms: [...], joinRoom })

    render(<RoomList />)
    fireEvent.click(screen.getByText('テスト部屋'))

    expect(joinRoom).toHaveBeenCalledWith('1')
  })
})
```

---

## 5. E2Eテスト戦略

### Decision: Playwright + mock-socket-server（開発時）/ 実サーバー（CI時）

### Rationale
- Playwrightは既にインストール済み
- 開発時はWebSocketサーバーをモックして高速テスト
- CI環境では実サーバーを起動して統合テスト

### Test Scenarios (Priority Order)

| シナリオ | 優先度 | カバー範囲 |
|---------|--------|-----------|
| 名前設定 → ロビー遷移 | P1 | US2 |
| ルーム作成 → 参加 | P1 | US3 |
| ゲーム開始 → 役職表示 | P2 | US5, US6 |
| 質問 → 回答 → 投票 → 結果 | P2 | US7, US8, US9 |
| エラーハンドリング | P3 | US10 |

### Implementation Pattern

```typescript
// e2e/name-setting.spec.ts
import { test, expect } from '@playwright/test'

test.describe('名前設定', () => {
  test('有効な名前を入力するとロビーに遷移する', async ({ page }) => {
    await page.goto('/')

    await page.fill('[data-testid="nickname-input"]', 'テストユーザー')
    await page.click('[data-testid="submit-button"]')

    await expect(page).toHaveURL('/lobby')
    await expect(page.getByText('ルーム一覧')).toBeVisible()
  })

  test('空の名前ではエラーが表示される', async ({ page }) => {
    await page.goto('/')

    await page.click('[data-testid="submit-button"]')

    await expect(page.getByText('ニックネームを入力してください')).toBeVisible()
  })
})
```

---

## テストカバレッジ戦略

### 目標達成のためのアプローチ

| レイヤー | 目標 | 戦略 |
|---------|------|------|
| handlers.ts | 100% | 全メッセージタイプのテストケース作成 |
| stores/*.ts | 90%+ | 全アクションと状態遷移のテスト |
| hooks/*.ts | 80%+ | 主要フローとエラーケースのテスト |
| components/ | 70%+ | ユーザーインタラクションのテスト |

### カバレッジ測定

```bash
npm run test:ci  # vitest run --coverage
```

### 除外ファイル（カバレッジ対象外）

- `src/test/setup.ts` - テストセットアップ
- `src/types/*.ts` - 型定義のみ
- `src/components/ui/*` - shadcn/uiコンポーネント

---

## 未解決事項: なし

すべての技術的選択が決定済み。Phase 1に進む準備完了。
