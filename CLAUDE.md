# CLAUDE.md

Online Quiz - インサイダーゲームのNext.jsクライアント（TDD開発）

## 📍 クイックリファレンス

| ドキュメント | パス | 内容 |
|-------------|------|------|
| **GitHub Issues** | `gh issue list` | 今やるべきタスク（様書より優先） |
| **仕様書** | `docs/specs/client-tdd/spec.md` | 要件・受け入れ基準 |
| **API型** | `docs/specs/client-tdd/contracts/websocket-messages.ts` | WebSocket型定義 |
| **データモデル** | `docs/specs/client-tdd/data-model.md` | エンティティ定義 |
| **タスク詳細** | `docs/specs/client-tdd/tasks.md` | 各Issueの詳細タスク |
| **Next.js設計原則** | `docs/nextjs-basic-principle/` | akfm「Next.jsの考え方」（設計判断時必読） |
| **デザイン仕様** | `docs/specs/frontend-redesign/design-spec.md` | NEON NOIRデザインシステム（UI実装時必読） |
| **デザインタスク** | `docs/specs/frontend-redesign/tasks.md` | フロントエンドリデザイン82タスク |

## 📘 Next.js 設計原則（必読）

> **重要**: UIコンポーネント実装時は必ず `docs/nextjs-basic-principle/` を参照すること

### 参照タイミング

| 状況 | 参照すべきドキュメント |
|------|----------------------|
| Container/Presentational分離で迷った時 | `part_2_container_presentational_pattern.md` |
| `"use client"`の配置で迷った時 | `part_2_bundle_boundary.md` |
| Server/Client Componentの使い分け | `part_2_client_components_usecase.md` |
| Provider実装時 | `part_2_composition_pattern.md` |
| エラーハンドリング実装時 | `part_5_error_handling.md` |
| Suspense/ローディング実装時 | `part_4_suspense_and_streaming.md` |

### 本プロジェクトで特に重要な章

```
docs/nextjs-basic-principle/
├── part_2_container_presentational_pattern.md  ⭐ 最重要
├── part_2_bundle_boundary.md                   ⭐ 最重要
├── part_2_composition_pattern.md               ⭐ 最重要
├── part_2_client_components_usecase.md
├── part_5_error_handling.md
└── part_4_suspense_and_streaming.md
```

### 設計判断フロー

```
1. UIコンポーネント作成時
   → part_2_container_presentational_pattern.md を読む
   → Container（"use client"）とPresentational（純粋UI）に分離

2. "use client" を書く前に
   → part_2_bundle_boundary.md を読む
   → 本当にClientで実行が必要か確認

3. Providerパターン使用時
   → part_2_composition_pattern.md を読む
   → childrenでServer Componentsを受け取る設計
```

## 🎨 NEON NOIR デザインシステム

> **重要**: UIコンポーネントのスタイリング時は必ず `docs/specs/frontend-redesign/design-spec.md` を参照すること

### コンセプト

**NEON NOIR** - インサイダーゲームの感情体験を増幅するダークテーマ × ネオンアクセント

| 要素 | 説明 |
|------|------|
| **DARK BASE** | 紫がかった深い黒（純粋な黒ではない） |
| **NEON ACCENTS** | Citizen=シアン、Insider=マゼンタ、Highlight=ゴールド |
| **GLOW EFFECTS** | box-shadowによる発光エフェクト |
| **DRAMATIC REVEALS** | 役職公開・結果発表での高インパクトアニメーション |

### カラーシステム（OKLCH）

```css
/* 背景 */
--bg-deep: oklch(0.12 0.02 280);      /* メイン背景 */
--bg-surface: oklch(0.16 0.02 280);   /* カード背景 */
--bg-elevated: oklch(0.20 0.02 280);  /* モーダル背景 */

/* ネオンアクセント */
--neon-cyan: oklch(0.85 0.20 195);    /* Citizen / Primary */
--neon-magenta: oklch(0.70 0.25 350); /* Insider / Danger */
--neon-gold: oklch(0.80 0.18 85);     /* Highlight / Warning */
--neon-lime: oklch(0.85 0.22 130);    /* Success */
--neon-red: oklch(0.65 0.25 25);      /* Error / Urgent */
```

### 参照タイミング

| 状況 | 参照すべきセクション |
|------|---------------------|
| 色の選択で迷った時 | `design-spec.md` → Color System |
| ボタンのバリアント追加時 | `design-spec.md` → Button |
| カードのスタイリング時 | `design-spec.md` → Card |
| アニメーション追加時 | `design-spec.md` → Animation System |
| 役職公開画面の実装時 | `design-spec.md` → Role Reveal Screen |
| 結果画面の実装時 | `design-spec.md` → Result Screen |

### デザインIssue

| Issue | Phase | 内容 |
|-------|-------|------|
| #91 | 1 | デザインシステム基盤（CSS変数、アニメーション、フォント） |
| #92 | 2 | 基本UIコンポーネント（Button, Card, Input） |
| #93 | 3 | 共有コンポーネント（Timer, Toast, Chat） |
| #94 | 4 | ハイインパクト画面（役職公開、結果発表） |
| #95 | 5 | フロー画面（名前入力、ロビー、待機室） |
| #96 | 6 | インタラクション画面（質問、投票） |
| #97 | 7 | ポリッシュ・QA |
| #98 | - | Epic（全体概要） |

### UI実装判断フロー

```
1. UIコンポーネント作成・修正時
   → design-spec.md を読む
   → 適切なカラー変数とバリアントを使用

2. アニメーション追加時
   → design-spec.md → Animation System を読む
   → 定義済みのkeyframeとutilityクラスを使用

3. 新しい画面実装時
   → design-spec.md → Screen-by-Screen Specifications を読む
   → ワイヤーフレームに従って実装
```

## 🎫 Issue駆動開発

### 作業開始時
```bash
# 1. 最新化
git checkout develop && git pull

# 2. 次のIssue確認
gh issue list --state open --limit 10
gh issue view <番号>

# 3. ブランチ作成
git checkout -b feature/issue-<番号>
```

- 一度のセッションで一つのissueのみを処理すること。issueごとにコンテキストを分ける方針。

### 作業フロー
```
1. Issue確認 → gh issue view <番号>
2. ブランチ作成 → feature/issue-<番号>
3. TDD実施（下記参照）
4. コミット（1機能 or 1テストごとに細かく）
5. PR作成 → closes #<番号> を含める
6. レビュー依頼 → ユーザーにレビューを依頼して待機
7. レビュー承認後 → developにマージ
8. ブランチ削除・issueクローズ
```

### PR作成
```bash
gh pr create --title "[#<番号>] タイトル" --body "closes #<番号>"
```

> **重要**: PR作成後、**必ずユーザーのレビューを待つこと**
> - 自動マージは禁止
> - レビューコメントがあれば対応してから再度レビュー依頼
> - 承認（Approve）を受けてからマージ

### レビュー後のマージ
```bash
# レビュー承認後のみ実行
gh pr merge --squash --delete-branch
```

### 作業完了後
```bash
git checkout develop && git pull
```

### Issue一覧 (36件)

| Phase | Issues | 内容 |
|-------|--------|------|
| 1 | #1-#3 | セットアップ |
| 2 | #4-#8, #38 | 基盤実装（handlers, stores, hooks, WebSocketProvider） |
| 3 | #9-#10 | ニックネーム設定（Container/Presentational分離） |
| 4 | #11-#14 | ルーム管理（Container/Presentational分離） |
| 5 | #15-#17 | チャット（Container/Presentational分離） |
| 6 | #18-#19 | 待機室（Container/Presentational分離） |
| 7 | #20-#21 | 役職割り当て（Container/Presentational分離） |
| 8 | #22-#23 | 質問フェーズ（Container/Presentational分離） |
| 9 | #24 | 投票フェーズ（Container/Presentational分離） |
| 10 | #25 | 結果表示（Container/Presentational分離） |
| 11 | #26-#28 | エラーハンドリング |
| 12 | #29-#31 | E2Eテスト |
| 13 | #32-#35 | 仕上げ |

**次のIssue**: #1 → #2 → #3 → #4... → #8 → #38 → #9... の順で進める

## 🌿 ブランチ戦略

```
main ─────────────────●─────────────────●─────→ (本番: Cloudflare Pages)
                      ↑                 ↑
develop ─●─●─●────────●─●─●─●─●─────────●─────→ (開発統合)
          │ │ │         │ │ │ │ │
          #1 #2 #3      #4 #5 #6 #7 #8
          Phase 1       Phase 2
```

| ブランチ | 役割 | マージタイミング |
|---------|------|-----------------|
| `feature/issue-N` | 個別Issue作業 | 完了後 → develop |
| `develop` | 開発統合 | Phase完了 or 安定時 → main |
| `main` | 本番リリース | push時 → Cloudflare自動デプロイ |

## 🧪 TDDフロー

```
1. テスト書く (Red)     → npm run test で失敗確認
2. 最小実装 (Green)     → テストが通る最小コード
3. リファクタ (Refactor) → きれいにする
4. 品質チェック         → npm run lint && npm run build
5. コミット            → 1機能/1テストごとに細かく
6. 繰り返し
```

### コミット前チェック
```bash
npm run lint && npm run build && npm run test:ci
```

### UI実装時（任意）
```bash
npm run dev  # localhost:3000 で目視確認
```

## コマンド

```bash
# TDD開発
npm run test          # watchモード（メイン）
npm run test:ci       # カバレッジ確認

# ビルド・確認
npm run dev           # 開発サーバー
npm run lint          # Lint
npm run build         # ビルド確認
```

## カバレッジ目標

| 対象 | 目標 | ファイル |
|------|------|---------|
| ハンドラ | 100% | `lib/websocket/handlers.ts` |
| Store | 90%+ | `stores/*.ts` |
| Hooks | 80%+ | `hooks/*.ts` |
| UI (Presentational) | 80%+ | `**/presentational.tsx` |
| UI (Container) | 70%+ | `**/container.tsx` |

## プロジェクト構造

> **設計原則**: `docs/nextjs-basic-principle/` 準拠
> - Container/Presentationalパターン → `part_2_container_presentational_pattern.md`
> - `_containers/`ディレクトリでページ単位コロケーション → `part_2_container_1st_design.md`
> - `"use client"`はContainer層にのみ配置 → `part_2_bundle_boundary.md`

```
src/
├── app/
│   ├── layout.tsx                    # Server Component + WebSocketProvider
│   ├── page.tsx                      # Server Component（名前入力）
│   ├── _containers/
│   │   └── name-form/                # Container/Presentational分離
│   │       ├── container.tsx         # "use client" + Store連携
│   │       └── presentational.tsx    # 純粋UI（props依存）
│   ├── lobby/
│   │   ├── page.tsx
│   │   └── _containers/
│   │       ├── room-list/
│   │       └── create-room-modal/
│   └── room/[roomId]/
│       ├── page.tsx
│       └── _containers/
│           ├── waiting-room/
│           ├── role-reveal/
│           ├── question-phase/
│           ├── voting-phase/
│           └── result-screen/
├── components/
│   ├── ui/                           # shadcn/ui
│   ├── providers/                    # Client Boundary集約
│   │   └── websocket-provider.tsx
│   └── shared/                       # 複数ページ共有
│       ├── chat-panel/
│       └── timer/
├── hooks/                            # カスタムフック
├── stores/                           # Zustand stores
├── lib/websocket/                    # WebSocket関連
└── types/                            # 型定義
```

## 技術スタック

- Next.js 15.5.2 (App Router) + React 19
- TypeScript 5.x
- Zustand 5.x（状態管理）
- Tailwind CSS 4.x + shadcn/ui
- Vitest + Testing Library + Playwright
- Cloudflare Pages

## 環境変数

```bash
NEXT_PUBLIC_WS_URL=ws://localhost:8080      # dev
NEXT_PUBLIC_WS_URL=wss://api.min-sider.com  # prod
```

## メモ

- WebSocketプロトコル詳細 → `contracts/websocket-messages.ts` 参照
- 30秒Ping必須（Cloudflare 100秒タイムアウト対策）
- バックエンド: C++ WebSocketサーバー（別リポジトリ）
