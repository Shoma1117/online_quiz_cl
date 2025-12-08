/**
 * UserStore
 *
 * ユーザー情報（ニックネーム）を管理するZustand store
 */
import { create } from 'zustand'

export interface UserState {
  nickName: string | null
  isNameSet: boolean
}

export interface UserActions {
  setNickName: (name: string) => boolean
  confirmNameSet: () => void
  reset: () => void
}

export type UserStore = UserState & UserActions

const initialState: UserState = {
  nickName: null,
  isNameSet: false,
}

/**
 * ニックネームのバリデーション
 * @param name バリデーション対象の名前
 * @returns トリム後の名前（有効な場合）またはnull（無効な場合）
 */
const validateNickName = (name: string): string | null => {
  const trimmed = name.trim()
  if (trimmed.length < 1 || trimmed.length > 20) {
    return null
  }
  return trimmed
}

export const useUserStore = create<UserStore>((set) => ({
  ...initialState,

  setNickName: (name: string): boolean => {
    const validatedName = validateNickName(name)
    if (validatedName === null) {
      return false
    }
    set({ nickName: validatedName })
    return true
  },

  confirmNameSet: () =>
    set({
      isNameSet: true,
    }),

  reset: () => set(initialState),
}))
