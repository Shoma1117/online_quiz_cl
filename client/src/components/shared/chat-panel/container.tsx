'use client'

/**
 * ChatPanelContainer
 *
 * チャットパネルのContainerコンポーネント
 * - Store連携（ChatStore, UserStore）
 * - WebSocket統合
 *
 * @see docs/nextjs-basic-principle/part_2_container_presentational_pattern.md
 */

import { useEffect, useCallback } from 'react'
import { ChatPanelPresentation } from './presentational'
import { useChatStore } from '@/stores/chatStore'
import { useUserStore } from '@/stores/userStore'
import { useWebSocket } from '@/components/providers/websocket-provider'
import type { ServerMessage, ServerChatMessage } from '@/types/websocket'

/**
 * チャットパネルのContainer Component
 */
export function ChatPanelContainer() {
  const { send, subscribe, unsubscribe } = useWebSocket()

  // ChatStore連携
  const messages = useChatStore((state) => state.messages)
  const addMessage = useChatStore((state) => state.addMessage)

  // UserStore連携
  const nickName = useUserStore((state) => state.nickName)

  // ServerChatMessage受信時の処理
  useEffect(() => {
    const handleChat = (message: ServerMessage) => {
      const chatMsg = message as ServerChatMessage
      addMessage(chatMsg.nickName, chatMsg.message)
    }

    subscribe('chat', handleChat)

    return () => {
      unsubscribe('chat', handleChat)
    }
  }, [subscribe, unsubscribe, addMessage])

  // メッセージ送信
  const handleSend = useCallback(
    (message: string) => {
      send({
        type: 'chat',
        message,
      })
    },
    [send]
  )

  return (
    <ChatPanelPresentation
      messages={messages}
      currentUserNickName={nickName}
      onSend={handleSend}
    />
  )
}
