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
6. developにマージ → ブランチ削除
7. issueをクローズ
```

### PR作成
```bash
gh pr create --title "[#<番号>] タイトル" --body "closes #<番号>"
```

### 作業完了後
```bash
git checkout develop && git pull
git branch -d feature/issue-<番号>
```

### Issue一覧 (35件)

| Phase | Issues | 内容 |
|-------|--------|------|
| 1 | #1-#3 | セットアップ |
| 2 | #4-#8 | 基盤実装（handlers, stores, hooks） |
| 3 | #9-#10 | ニックネーム設定 |
| 4 | #11-#14 | ルーム管理 |
| 5 | #15-#17 | チャット |
| 6 | #18-#19 | 待機室 |
| 7 | #20-#21 | 役職割り当て |
| 8 | #22-#23 | 質問フェーズ |
| 9 | #24 | 投票フェーズ |
| 10 | #25 | 結果表示 |
| 11 | #26-#28 | エラーハンドリング |
| 12 | #29-#31 | E2Eテスト |
| 13 | #32-#35 | 仕上げ |

**次のIssue**: #1 → #2 → #3 → #4... の順で進める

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
| UI | 70%+ | `components/**/*.tsx` |

## プロジェクト構造

```
src/
├── app/                    # Next.js App Router
├── components/
│   ├── ui/                 # shadcn/ui
│   ├── lobby/              # ロビー系
│   └── game/               # ゲーム系
├── hooks/                  # カスタムフック
├── stores/                 # Zustand stores
├── lib/websocket/          # WebSocket関連
└── types/                  # 型定義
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
