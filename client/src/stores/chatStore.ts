/**
 * ChatStore
 *
 * プレイヤー間チャットメッセージを管理するZustand store
 */
import { create } from 'zustand'

/**
 * プレイヤーチャットメッセージ
 */
export interface PlayerChatMessage {
  id: string
  nickName: string
  message: string
  timestamp: number
}

export interface ChatState {
  messages: PlayerChatMessage[]
}

export interface ChatActions {
  addMessage: (nickName: string, message: string) => void
  clearMessages: () => void
  reset: () => void
}

export type ChatStore = ChatState & ChatActions

/** メッセージの最大保持件数 */
const MAX_MESSAGES = 100

const initialState: ChatState = {
  messages: [],
}

/**
 * ユニークIDを生成する
 */
const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`
}

export const useChatStore = create<ChatStore>((set) => ({
  ...initialState,

  addMessage: (nickName: string, message: string) =>
    set((state) => {
      const newMessage: PlayerChatMessage = {
        id: generateId(),
        nickName,
        message,
        timestamp: Date.now(),
      }

      const newMessages = [...state.messages, newMessage]

      // 上限を超えた場合、古いメッセージを削除
      if (newMessages.length > MAX_MESSAGES) {
        return { messages: newMessages.slice(-MAX_MESSAGES) }
      }

      return { messages: newMessages }
    }),

  clearMessages: () => set({ messages: [] }),

  reset: () => set(initialState),
}))
