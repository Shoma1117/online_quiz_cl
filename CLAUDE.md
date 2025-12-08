# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Online Quiz - インサイダーゲーム（人狼系推理ゲーム）のNext.jsクライアント。

- **バックエンド**: C++ WebSocketサーバー（別リポジトリ: `/mnt/c/Online_Quiz/Server`）
- **プレイヤー数**: 3-4人
- **役職**: インサイダー1人、市民2-3人
- **ゲームフロー**: 待機 → 役職発表 → 質問フェーズ(180秒) → 投票フェーズ(60秒) → 結果

## Architecture

```
Cloudflare
├── Pages (Next.js)     → example.com
└── Tunnel → EC2        → game.example.com (WebSocket)
```

**Tech Stack:**
- Next.js 15 (App Router)
- TypeScript
- Tailwind CSS + shadcn/ui
- Zustand (状態管理)
- Cloudflare Pages (ホスティング)

## Build Commands

```bash
npm run dev              # 開発サーバー起動 (localhost:3000)
npm run build            # 本番ビルド
npm run lint             # ESLint実行
npm run pages:build      # Cloudflare Pages用ビルド
npm run pages:preview    # Cloudflare Pagesローカルプレビュー
npm run pages:deploy     # Cloudflare Pagesデプロイ
```

## Test Commands

```bash
npm run test             # Vitest実行（watchモード）
npm run test:watch       # Vitest watchモード
npm run test:ci          # CI用テスト実行（カバレッジ付き）
npm run test:ui          # Vitest UI
npm run e2e              # Playwright E2Eテスト
npm run e2e:ui           # Playwright UI
```

## TDD Development

このプロジェクトはTDD（テスト駆動開発）で進める。

**テスト対象の優先度:**
1. `lib/websocket/handlers.ts` - メッセージハンドラ（純粋関数、100%カバレッジ目標）
2. `stores/*.ts` - Zustand stores（状態遷移、90%+カバレッジ目標）
3. `hooks/*.ts` - カスタムフック（80%+カバレッジ目標）
4. `components/**/*.tsx` - UIコンポーネント（70%+カバレッジ目標）

**テストファイル配置:**
- ユニットテスト: 対象ファイルと同じディレクトリに `*.test.ts(x)`
- E2Eテスト: `e2e/` ディレクトリ

## WebSocket Protocol

サーバー: `ws://localhost:8080` (dev) / `wss://game.example.com` (prod)

### Client → Server Messages

| type | payload | 説明 |
|------|---------|------|
| `SET_NAME` | `{ nickName }` | ニックネーム設定 |
| `CREATE_ROOM` | `{ roomName, category }` | ルーム作成 |
| `JOIN_ROOM` | `{ roomId }` | ルーム参加 |
| `GET_ROOM_LIST` | - | ルーム一覧取得 |
| `LEAVE_ROOM` | - | ルーム退出 |
| `START_GAME` | - | ゲーム開始(ホストのみ) |
| `ASK_QUESTION` | `{ question }` | LLMに質問 |
| `SUBMIT_ANSWER` | `{ answer }` | お題の回答 |
| `VOTE_INSIDER` | `{ targetPlayerId }` | インサイダー投票 |
| `RESTART_GAME` | - | ゲーム再開 |

### Server → Client Messages

| type | payload | 説明 |
|------|---------|------|
| `NAME_SET` | - | 名前設定完了 |
| `ROOM_CREATED` | `{ roomId, roomName }` | ルーム作成完了 |
| `ROOM_LIST` | `{ rooms[] }` | ルーム一覧 |
| `PLAYER_JOINED` | `{ playerName, playerList }` | プレイヤー参加 |
| `PLAYER_LEFT` | `{ playerName }` | プレイヤー退出 |
| `GAME_STARTED` | `{ playerList }` | ゲーム開始 |
| `ROLE_ASSIGNED` | `{ role, topic? }` | 役職割り当て(インサイダーのみtopic付き) |
| `LLM_ANSWER` | `{ question, answer }` | LLM回答 |
| `ANSWER_RESULT` | `{ correct, playerNickName, correctAnswer? }` | 回答結果 |
| `VOTING_STARTED` | `{ timeLimit, votablePlayers }` | 投票開始 |
| `VOTE_ACCEPTED` | `{ playerId }` | 投票受付 |
| `GAME_ENDED` | `{ insiderCaught, winnerTeam, insiderNickName, votes }` | ゲーム終了 |

### Error Messages

`ROOM_NOT_FOUND`, `ROOM_MAX_PLAYERS`, `NOT_HOST`, `NOT_IN_ROOM`, `YOU_IN_ROOM`, `NOT_SET_NAME`, `NOT_QUESTIONING_PHASE`, `ALREADY_ANSWERED`, `EMPTY_ANSWER`, `NOT_VOTING_PHASE`, `INVALID_VOTE_TARGET`, `ALREADY_VOTED`, `INSUFFICIENT_PLAYERS`

## Project Structure

```
client/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── layout.tsx         # WebSocket Provider含む
│   │   ├── page.tsx           # 名前入力画面
│   │   ├── lobby/page.tsx     # ルーム一覧
│   │   └── room/[roomId]/page.tsx  # ゲームルーム
│   │
│   ├── components/
│   │   ├── ui/                # shadcn/ui
│   │   ├── lobby/             # RoomList, CreateRoomModal
│   │   └── game/              # WaitingRoom, QuestionPhase, VotingPhase, etc.
│   │
│   ├── hooks/
│   │   └── useWebSocket.ts    # WebSocket接続管理
│   │
│   ├── stores/                # Zustand stores
│   │   ├── connectionStore.ts
│   │   ├── userStore.ts
│   │   ├── roomStore.ts
│   │   └── gameStore.ts
│   │
│   ├── lib/
│   │   └── websocket/
│   │       ├── client.ts      # WebSocketクライアント
│   │       └── handlers.ts    # メッセージハンドラ
│   │
│   └── types/                 # 型定義
│
├── wrangler.toml              # Cloudflare Pages設定
└── next.config.ts
```

## State Management (Zustand)

- **connectionStore**: WebSocket接続状態
- **userStore**: ニックネーム、セッションID
- **roomStore**: 現在のルーム、ルーム一覧、プレイヤーリスト
- **gameStore**: フェーズ、役職、お題、タイマー、投票状態

## Environment Variables

```bash
NEXT_PUBLIC_WS_URL=ws://localhost:8080  # dev
NEXT_PUBLIC_WS_URL=wss://game.example.com  # prod
```

## Game Phases

1. **WAITING** - プレイヤー待機（3-4人必要）
2. **ROLE_ASSIGNING** - 役職割り当て
3. **QUESTIONING** - LLMに質問してお題を推理（180秒）
4. **VOTING** - インサイダーを投票で特定（60秒）
5. **RESULTS** - 勝敗発表

## WebSocket Ping (Cloudflare対応)

Cloudflareのアイドルタイムアウト(100秒)対策として、30秒ごとにPingを送信すること。

## Active Technologies
- TypeScript 5.x + Next.js 15.5.2 (App Router), React 19, Zustand 5.x, Tailwind CSS 4.x, shadcn/ui (001-client-tdd)
- localStorage（セッションID保存のみ） (001-client-tdd)

## Recent Changes
- 001-client-tdd: Added TypeScript 5.x + Next.js 15.5.2 (App Router), React 19, Zustand 5.x, Tailwind CSS 4.x, shadcn/ui
