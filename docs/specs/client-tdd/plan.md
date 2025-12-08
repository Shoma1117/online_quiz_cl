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

```text
client/
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── layout.tsx               # WebSocket Provider
│   │   ├── page.tsx                 # 名前入力画面
│   │   ├── lobby/page.tsx           # ルーム一覧
│   │   └── room/[roomId]/page.tsx   # ゲームルーム
│   │
│   ├── components/
│   │   ├── ui/                      # shadcn/ui
│   │   ├── lobby/                   # RoomList, CreateRoomModal
│   │   └── game/                    # WaitingRoom, QuestionPhase, VotingPhase, etc.
│   │
│   ├── hooks/
│   │   ├── useWebSocket.ts          # WebSocket接続管理
│   │   └── useWebSocket.test.ts     # フックテスト
│   │
│   ├── stores/                      # Zustand stores
│   │   ├── connectionStore.ts
│   │   ├── connectionStore.test.ts
│   │   ├── userStore.ts
│   │   ├── userStore.test.ts
│   │   ├── roomStore.ts
│   │   ├── roomStore.test.ts
│   │   ├── gameStore.ts
│   │   ├── gameStore.test.ts
│   │   ├── chatStore.ts             # プレイヤー間チャット
│   │   └── chatStore.test.ts
│   │
│   ├── lib/
│   │   └── websocket/
│   │       ├── client.ts            # WebSocketクライアント
│   │       ├── client.test.ts
│   │       ├── handlers.ts          # メッセージハンドラ（純粋関数）
│   │       └── handlers.test.ts     # 100%カバレッジ目標
│   │
│   ├── types/
│   │   └── index.ts                 # 型定義
│   │
│   └── test/
│       └── setup.ts                 # テストセットアップ
│
├── e2e/                             # Playwright E2Eテスト
│   ├── name-setting.spec.ts
│   ├── lobby.spec.ts
│   └── game-flow.spec.ts
│
├── vitest.config.ts
├── playwright.config.ts
└── package.json
```

**Structure Decision**: 既存のNext.js App Router構造を維持。各ファイルに対応する`.test.ts(x)`ファイルを同階層に配置（コロケーション）。

## TDD実装順序

テストの依存関係と優先度に基づく実装順序：

### Layer 1: 基盤（P1優先度）
1. **lib/websocket/handlers.ts** - 純粋関数、依存なし、100%カバレッジ
2. **stores/connectionStore.ts** - 接続状態管理
3. **stores/userStore.ts** - ユーザー状態管理
4. **lib/websocket/client.ts** - WebSocketクライアント（mock-socket使用）
5. **hooks/useWebSocket.ts** - 接続フック

### Layer 2: ルーム管理（P1/P2優先度）
6. **stores/roomStore.ts** - ルーム状態管理
7. **stores/chatStore.ts** - プレイヤーチャット状態
8. **components/lobby/** - ロビーUI

### Layer 3: ゲームロジック（P2優先度）
9. **stores/gameStore.ts** - ゲーム状態管理
10. **components/game/** - ゲームUI

### Layer 4: E2E（統合テスト）
11. **e2e/*.spec.ts** - 主要フロー検証

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| なし | - | - |

シンプルな構造を維持。追加の複雑さは不要。
