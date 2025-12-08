'use client'

/**
 * NameFormContainer
 *
 * 名前入力フォームのContainerコンポーネント
 * - Store連携（UserStore, useWebSocket）
 * - バリデーションロジック
 * - ルーティング
 *
 * @see docs/nextjs-basic-principle/part_2_container_presentational_pattern.md
 */

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { NameFormPresentation } from './presentational'
import { useUserStore } from '@/stores/userStore'
import { useWebSocket } from '@/components/providers/websocket-provider'
import type { NameSetMessage, ServerMessage, ErrorMessage } from '@/types/websocket'

/**
 * 名前入力フォームのContainer Component
 */
export function NameFormContainer() {
  const router = useRouter()
  const { send, connect, subscribe, unsubscribe } = useWebSocket()
  const userNickName = useUserStore((state) => state.nickName)
  const setNickName = useUserStore((state) => state.setNickName)
  const confirmNameSet = useUserStore((state) => state.confirmNameSet)

  const [value, setValue] = useState(userNickName ?? '')
  const [error, setError] = useState<string | undefined>(undefined)
  const [isLoading, setIsLoading] = useState(false)

  // WebSocket接続を開始
  useEffect(() => {
    connect()
  }, [connect])

  // NAME_SET受信時の処理
  useEffect(() => {
    const handleNameSet = (message: ServerMessage) => {
      const msg = message as NameSetMessage
      setNickName(msg.nickName)
      confirmNameSet()
      setIsLoading(false)
      router.push('/lobby')
    }

    const handleError = (message: ServerMessage) => {
      const errorMsg = message as ErrorMessage
      if (errorMsg.type === 'NOT_SET_NAME') {
        setError(errorMsg.message)
        setIsLoading(false)
      }
    }

    subscribe('NAME_SET', handleNameSet)
    subscribe('NOT_SET_NAME', handleError)

    return () => {
      unsubscribe('NAME_SET', handleNameSet)
      unsubscribe('NOT_SET_NAME', handleError)
    }
  }, [subscribe, unsubscribe, setNickName, confirmNameSet, router])

  const handleChange = useCallback((newValue: string) => {
    setValue(newValue)
    // 入力時にエラーをクリア
    if (error) {
      setError(undefined)
    }
  }, [error])

  const handleSubmit = useCallback(() => {
    const trimmedValue = value.trim()

    // バリデーション
    if (trimmedValue.length === 0) {
      setError('ニックネームを入力してください')
      return
    }

    if (trimmedValue.length > 20) {
      setError('20文字以内で入力してください')
      return
    }

    // エラーをクリアして送信
    setError(undefined)
    setIsLoading(true)

    send({
      type: 'SET_NAME',
      nickName: trimmedValue,
    })
  }, [value, send])

  return (
    <NameFormPresentation
      value={value}
      error={error}
      isLoading={isLoading}
      onChange={handleChange}
      onSubmit={handleSubmit}
    />
  )
}
