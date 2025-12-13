/**
 * CreateRoomModalPresentation
 *
 * ルーム作成モーダルのPresentationalコンポーネント
 * - 純粋なUIコンポーネント（propsのみに依存）
 * - Container Componentから呼び出される
 *
 * @see docs/nextjs-basic-principle/part_2_container_presentational_pattern.md
 */

import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export interface CreateRoomFormData {
  roomName: string
  category: string
}

export interface CreateRoomModalPresentationProps {
  isOpen: boolean
  isLoading: boolean
  error: string | null
  onSubmit: (data: CreateRoomFormData) => void
  onClose: () => void
}

/** デフォルトカテゴリ */
const DEFAULT_CATEGORIES = ['動物', '食べ物', '日用品', '場所'] as const

/**
 * ルーム作成モーダルのPresentation Component
 */
export function CreateRoomModalPresentation({
  isOpen,
  isLoading,
  error,
  onSubmit,
  onClose,
}: CreateRoomModalPresentationProps) {
  const [roomName, setRoomName] = useState('')
  const [category, setCategory] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit({ roomName, category })
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        showCloseButton={false}
        className="bg-bg-elevated/95 backdrop-blur-lg border-white/15 shadow-[0_0_30px_var(--glow-cyan)]"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-xl text-neon-cyan">
            ルームを作成
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="roomName" className="text-text-secondary">
              ルーム名
            </Label>
            <Input
              id="roomName"
              value={roomName}
              onChange={(e) => setRoomName(e.target.value)}
              placeholder="ルーム名を入力"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="category" className="text-text-secondary">
              カテゴリ
            </Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger
                id="category"
                aria-label="カテゴリ"
                className="bg-bg-surface border-white/10 text-text-primary focus:border-neon-cyan focus:ring-neon-cyan/20"
              >
                <SelectValue placeholder="カテゴリを選択" />
              </SelectTrigger>
              <SelectContent className="bg-bg-elevated border-white/15">
                {DEFAULT_CATEGORIES.map((cat) => (
                  <SelectItem
                    key={cat}
                    value={cat}
                    className="text-text-primary hover:bg-neon-cyan/10 focus:bg-neon-cyan/10"
                  >
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {error && (
            <div role="alert" className="text-sm text-neon-red">
              {error}
            </div>
          )}

          <DialogFooter>
            <Button type="button" variant="ghost-neon" onClick={onClose}>
              キャンセル
            </Button>
            <Button type="submit" variant="neon" disabled={isLoading}>
              {isLoading ? '作成中...' : '作成'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
