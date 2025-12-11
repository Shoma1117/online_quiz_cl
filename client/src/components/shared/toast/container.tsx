'use client'

/**
 * Toast Container
 *
 * errorStoreと連携してトースト通知を表示するContainer
 *
 * @see docs/nextjs-basic-principle/part_2_container_presentational_pattern.md
 */
import { useEffect, useRef } from 'react'
import { useErrorStore } from '@/stores/errorStore'
import { ToastContainer } from './presentational'

/**
 * トースト通知Provider
 *
 * アプリ全体でトースト通知を表示するために使用
 * layout.tsxに配置することを想定
 */
export function ToastProvider() {
  const toasts = useErrorStore((state) => state.toasts)
  const removeToast = useErrorStore((state) => state.removeToast)
  const timersRef = useRef<Map<string, NodeJS.Timeout>>(new Map())

  // 自動削除タイマーの管理
  useEffect(() => {
    const currentTimers = timersRef.current

    toasts.forEach((toast) => {
      // 既にタイマーがあればスキップ
      if (currentTimers.has(toast.id)) return

      // duration > 0 の場合のみ自動削除
      if (toast.duration > 0) {
        const timer = setTimeout(() => {
          removeToast(toast.id)
          currentTimers.delete(toast.id)
        }, toast.duration)
        currentTimers.set(toast.id, timer)
      }
    })

    // 削除されたトーストのタイマーをクリア
    const currentToastIds = new Set(toasts.map((t) => t.id))
    currentTimers.forEach((timer, id) => {
      if (!currentToastIds.has(id)) {
        clearTimeout(timer)
        currentTimers.delete(id)
      }
    })

    // クリーンアップ
    return () => {
      currentTimers.forEach((timer) => clearTimeout(timer))
      currentTimers.clear()
    }
  }, [toasts, removeToast])

  return <ToastContainer toasts={toasts} onClose={removeToast} />
}
