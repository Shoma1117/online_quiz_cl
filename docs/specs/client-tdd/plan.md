# Implementation Plan: クライアントサイドTDD開発

**Branch**: `001-client-tdd` | **Date**: 2025-12-08 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-client-tdd/spec.md`

## Summary

Online Quiz（インサイダーゲーム）クライアントの全機能をTDDで実装する。WebSocket通信基盤、Zustand状態管理、UIコンポーネントをテストファーストで開発し、以下のカバレッジ目標を達成する：
- WebSocketハンドラ: 100%
- Zustand Store: 90%+
- カスタムフック: 80%+
- UIコンポーネント: 70%+

## Technical Context

**Language/Version**: TypeScript 5.x
**Primary Dependencies**: Next.js 15.5.2 (App Router), React 19, Zustand 5.x, Tailwind CSS 4.x, shadcn/ui
**Storage**: localStorage（セッションID保存のみ）
**Testing**: Vitest 4.x + @testing-library/react 16.x + Playwright 1.57.x + mock-socket 9.x
**Target Platform**: Cloudflare Pages（静的サイト + Edge Runtime）
**Project Type**: Web Application（フロントエンドのみ、バックエンドは既存C++サーバー）
**Performance Goals**: 全操作1秒以内のフィードバック、60fps UI
**Constraints**: Cloudflare 100秒アイドルタイムアウト対策（30秒Ping）、オフライン時の再接続
**Scale/Scope**: 3-4人同時プレイ、10画面程度

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| 原則 | ステータス | 備考 |
|------|----------|------|
| TDD (Test-First) | PASS | Vitest + Testing Library + Playwright設定済み |
| シンプルさ | PASS | 単一フロントエンドプロジェクト、既存バックエンド利用 |
| テスト可能性 | PASS | 純粋関数ハンドラ、状態分離、mock-socket利用 |

## Project Structure

### Documentation (this feature)

```text
specs/001-client-tdd/
├── plan.md              # This file
├── research.md          # Phase 0: TDD戦略・テストパターン調査
├── data-model.md        # Phase 1: エンティティ定義
├── quickstart.md        # Phase 1: 開発クイックスタート
├── contracts/           # Phase 1: WebSocket API型定義
│   └── websocket-messages.ts
└── tasks.md             # Phase 2: 実装タスク（/speckit.tasksで生成）
```

### Source Code (repository root)

> **設計原則**: akfm「Next.jsの考え方」準拠
> - Container/Presentationalパターン（テスト容易性向上）
> - `_containers/`ディレクトリでページ単位コロケーション
> - `"use client"`はContainer層にのみ配置（バンドル境界最小化）
> - Compositionパターン（layout.tsx → WebSocketProvider → children）

```text
client/
├── src/
│   ├── app/                                    # Next.js App Router
│   │   ├── layout.tsx                          # Server Component + WebSocketProvider
│   │   ├── page.tsx                            # Server Component（名前入力）
│   │   ├── _containers/
│   │   │   └── name-form/                      # 名前入力フォーム
│   │   │       ├── index.ts                    # re-export
│   │   │       ├── container.tsx               # "use client" + Store連携
│   │   │       ├── container.test.tsx
│   │   │       ├── presentational.tsx          # 純粋UI（props依存）
│   │   │       └── presentational.test.tsx
│   │   │
│   │   ├── lobby/
│   │   │   ├── page.tsx                        # Server Component
│   │   │   └── _containers/
│   │   │       ├── room-list/                  # ルーム一覧
│   │   │       │   ├── index.ts
│   │   │       │   ├── container.tsx
│   │   │       │   ├── container.test.tsx
│   │   │       │   ├── presentational.tsx
│   │   │       │   └── presentational.test.tsx
│   │   │       └── create-room-modal/          # ルーム作成モーダル
│   │   │           ├── index.ts
│   │   │           ├── container.tsx
│   │   │           ├── container.test.tsx
│   │   │           ├── presentational.tsx
│   │   │           └── presentational.test.tsx
│   │   │
│   │   └── room/[roomId]/
│   │       ├── page.tsx                        # Server Component
│   │       └── _containers/
│   │           ├── waiting-room/               # 待機室
│   │           ├── role-reveal/                # 役職表示
│   │           ├── question-phase/             # 質問フェーズ
│   │           ├── voting-phase/               # 投票フェーズ
│   │           └── result-screen/              # 結果画面
│   │
│   ├── components/
│   │   ├── ui/                                 # shadcn/ui（変更なし）
│   │   ├── providers/                          # Client Boundary集約
│   │   │   ├── websocket-provider.tsx          # "use client"
│   │   │   └── websocket-provider.test.tsx
│   │   └── shared/                             # 複数ページで共有
│   │       ├── chat-panel/                     # チャットパネル
│   │       │   ├── index.ts
│   │       │   ├── container.tsx
│   │       │   ├── container.test.tsx
│   │       │   ├── presentational.tsx
│   │       │   └── presentational.test.tsx
│   │       └── timer/                          # タイマー
│   │           ├── index.ts
│   │           ├── container.tsx
│   │           ├── container.test.tsx
│   │           ├── presentational.tsx
│   │           └── presentational.test.tsx
│   │
│   ├── hooks/
│   │   ├── useWebSocket.ts                     # WebSocket接続管理
│   │   └── useWebSocket.test.ts
│   │
│   ├── stores/                                 # Zustand stores（変更なし）
│   │   ├── connectionStore.ts
│   │   ├── connectionStore.test.ts
│   │   ├── userStore.ts
│   │   ├── userStore.test.ts
│   │   ├── roomStore.ts
│   │   ├── roomStore.test.ts
│   │   ├── gameStore.ts
│   │   ├── gameStore.test.ts
│   │   ├── chatStore.ts
│   │   └── chatStore.test.ts
│   │
│   ├── lib/
│   │   └── websocket/
│   │       ├── client.ts
│   │       ├── client.test.ts
│   │       ├── handlers.ts
│   │       └── handlers.test.ts
│   │
│   ├── types/
│   │   └── index.ts
│   │
│   └── test/
│       └── setup.ts
│
├── e2e/
│   ├── name-setting.spec.ts
│   ├── lobby.spec.ts
│   └── game-flow.spec.ts
│
├── vitest.config.ts
├── playwright.config.ts
└── package.json
```

**Structure Decision**:
- **Container/Presentational分離**: 全UIコンポーネントをcontainer.tsx（Store連携）とpresentational.tsx（純粋UI）に分離
- **`_containers/`コロケーション**: ページ固有のコンポーネントはページディレクトリ内の`_containers/`に配置
- **テスト戦略**: Presentationalはprops mockのみでRTLテスト可能（テスト容易性向上）

## TDD実装順序

テストの依存関係と優先度に基づく実装順序：

### Layer 1: 基盤（P1優先度）
1. **lib/websocket/handlers.ts** - 純粋関数、依存なし、100%カバレッジ
2. **stores/connectionStore.ts** - 接続状態管理
3. **stores/userStore.ts** - ユーザー状態管理
4. **lib/websocket/client.ts** - WebSocketクライアント（mock-socket使用）
5. **hooks/useWebSocket.ts** - 接続フック
6. **components/providers/websocket-provider.tsx** - WebSocketProvider（Compositionパターン）

### Layer 2: ルーム管理（P1/P2優先度）
7. **stores/roomStore.ts** - ルーム状態管理
8. **stores/chatStore.ts** - プレイヤーチャット状態
9. **app/lobby/_containers/** - ロビーUI（Container/Presentational分離）

### Layer 3: ゲームロジック（P2優先度）
10. **stores/gameStore.ts** - ゲーム状態管理
11. **app/room/[roomId]/_containers/** - ゲームUI（Container/Presentational分離）
12. **components/shared/** - 共有コンポーネント（ChatPanel, Timer）

### Layer 4: E2E（統合テスト）
13. **e2e/*.spec.ts** - 主要フロー検証

## Container/Presentationalパターン

> 参考: akfm「Next.jsの考え方」Container/Presentationalパターン章

各UIコンポーネントは以下の構造で実装：

```tsx
// container.tsx - "use client" + Store連携
"use client"
import { useXxxStore } from "@/stores/xxxStore"
import { XxxPresentation } from "./presentational"

export function XxxContainer() {
  const data = useXxxStore((s) => s.data)
  const action = useXxxStore((s) => s.action)
  return <XxxPresentation data={data} onAction={action} />
}

// presentational.tsx - 純粋UI（props依存、"use client"不要）
type Props = { data: DataType; onAction: (arg: ArgType) => void }

export function XxxPresentation({ data, onAction }: Props) {
  return <div>...</div>
}
```

**テスト戦略**:
- **Presentational**: RTL + props mock（Store mock不要、テスト容易）
- **Container**: 統合テスト or 関数実行で戻り値検証

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| なし | - | - |

シンプルな構造を維持。追加の複雑さは不要。
