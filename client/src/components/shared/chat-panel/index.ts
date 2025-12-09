/**
 * ChatPanel コンポーネント
 *
 * プレイヤー間チャット機能を提供するコンポーネント。
 * Container/Presentationalパターンで実装。
 *
 * @example
 * ```tsx
 * import { ChatPanelContainer } from '@/components/shared/chat-panel'
 *
 * function LobbyPage() {
 *   return <ChatPanelContainer />
 * }
 * ```
 */

// Container (use client) - WebSocket + Store統合
export { ChatPanelContainer } from './container'

// Presentational - 純粋UI（テストやStorybookで直接使用可能）
export { ChatPanelPresentation } from './presentational'
export type { ChatPanelPresentationProps } from './presentational'
