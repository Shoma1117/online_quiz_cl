/**
 * ErrorStore
 *
 * トースト通知を管理するZustand store
 */
import { create } from 'zustand'
import type { ErrorCode } from '@/types/websocket'
import { ERROR_MESSAGES } from '@/types/websocket'

/**
 * トーストの種類
 */
export type ToastType = 'error' | 'warning' | 'success' | 'info'

/**
 * トースト型
 */
export interface Toast {
  id: string
  type: ToastType
  message: string
  duration: number // ms, 0 = 無期限
}

/**
 * エラーストアの状態
 */
export interface ErrorState {
  toasts: Toast[]
}

/**
 * エラーストアのアクション
 */
export interface ErrorActions {
  /** トーストを追加（IDを返す） */
  addToast: (toast: Omit<Toast, 'id'>) => string
  /** 指定IDのトーストを削除 */
  removeToast: (id: string) => void
  /** 全てのトーストをクリア */
  clearToasts: () => void
  /** ストアを初期状態にリセット */
  reset: () => void
  /** エラートーストを表示（便利メソッド） */
  showError: (message: string, duration?: number) => string
  /** エラーコードからトーストを表示 */
  showErrorFromCode: (errorCode: ErrorCode) => string
  /** 警告トーストを表示 */
  showWarning: (message: string, duration?: number) => string
  /** 成功トーストを表示 */
  showSuccess: (message: string, duration?: number) => string
  /** 情報トーストを表示 */
  showInfo: (message: string, duration?: number) => string
}

export type ErrorStore = ErrorState & ErrorActions

/**
 * ユニークなIDを生成
 */
function generateId(): string {
  return `toast-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`
}

const initialState: ErrorState = {
  toasts: [],
}

const DEFAULT_DURATION = 5000

export const useErrorStore = create<ErrorStore>((set, get) => ({
  ...initialState,

  addToast: (toast) => {
    const id = generateId()
    set((state) => ({
      toasts: [...state.toasts, { ...toast, id }],
    }))
    return id
  },

  removeToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    }))
  },

  clearToasts: () => {
    set({ toasts: [] })
  },

  reset: () => {
    set(initialState)
  },

  showError: (message, duration = DEFAULT_DURATION) => {
    return get().addToast({
      type: 'error',
      message,
      duration,
    })
  },

  showErrorFromCode: (errorCode) => {
    const message = ERROR_MESSAGES[errorCode] ?? '不明なエラーが発生しました'
    return get().addToast({
      type: 'error',
      message,
      duration: DEFAULT_DURATION,
    })
  },

  showWarning: (message, duration = DEFAULT_DURATION) => {
    return get().addToast({
      type: 'warning',
      message,
      duration,
    })
  },

  showSuccess: (message, duration = DEFAULT_DURATION) => {
    return get().addToast({
      type: 'success',
      message,
      duration,
    })
  },

  showInfo: (message, duration = DEFAULT_DURATION) => {
    return get().addToast({
      type: 'info',
      message,
      duration,
    })
  },
}))
