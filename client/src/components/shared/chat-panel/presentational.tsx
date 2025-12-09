/**
 * ChatPanelPresentation
 *
 * チャットパネルのPresentationalコンポーネント
 * - 純粋なUIコンポーネント（propsのみに依存）
 * - Container Componentから呼び出される
 *
 * @see docs/nextjs-basic-principle/part_2_container_presentational_pattern.md
 */

import { useState, useRef, useEffect, useId, type FormEvent } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import type { PlayerChatMessage } from '@/stores/chatStore'

export interface ChatPanelPresentationProps {
  messages: PlayerChatMessage[]
  currentUserNickName: string | null
  isLoading?: boolean
  onSend: (message: string) => void
}

/**
 * チャットパネルのPresentation Component
 */
export function ChatPanelPresentation({
  messages,
  currentUserNickName,
  isLoading = false,
  onSend,
}: ChatPanelPresentationProps) {
  const [inputValue, setInputValue] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const formId = useId()

  // 新しいメッセージが追加されたら自動スクロール
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const trimmedValue = inputValue.trim()
  const canSend = trimmedValue.length > 0 && !isLoading

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!canSend) return

    onSend(trimmedValue)
    setInputValue('')
  }

  const isOwnMessage = (message: PlayerChatMessage): boolean => {
    return currentUserNickName !== null && message.nickName === currentUserNickName
  }

  return (
    <div className="flex flex-col h-full">
      {/* メッセージリスト */}
      <div
        role="log"
        aria-live="polite"
        aria-label="チャットメッセージ"
        className="flex-1 overflow-y-auto p-4 space-y-3"
      >
        {messages.map((message) => {
          const own = isOwnMessage(message)
          return (
            <div
              key={message.id}
              data-testid="chat-message"
              data-own={own}
              className={`flex flex-col ${own ? 'items-end' : 'items-start'}`}
            >
              <span className="text-xs text-muted-foreground mb-1">
                {message.nickName}
              </span>
              <div
                className={`px-3 py-2 rounded-lg max-w-[80%] ${
                  own
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted'
                }`}
              >
                {message.message}
              </div>
            </div>
          )
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* 入力フォーム */}
      <form
        role="form"
        aria-label={`チャット入力フォーム-${formId}`}
        onSubmit={handleSubmit}
        className="border-t p-4 flex gap-2"
      >
        <Input
          type="text"
          placeholder="メッセージを入力..."
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          disabled={isLoading}
          className="flex-1"
        />
        <Button
          type="submit"
          disabled={!canSend}
        >
          送信
        </Button>
      </form>
    </div>
  )
}
