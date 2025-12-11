/**
 * Room Page
 *
 * ルームページ（Server Component）
 * - RoomPhaseControllerContainerをClient Componentとして読み込み
 * - roomIdパラメータを受け取る（将来的にはroom取得に使用）
 *
 * @see docs/nextjs-basic-principle/part_2_container_presentational_pattern.md
 */

export const runtime = 'edge'

import { RoomPhaseControllerContainer } from './_containers/room-phase-controller'

interface RoomPageProps {
  params: Promise<{
    roomId: string
  }>
}

export default async function RoomPage({ params }: RoomPageProps) {
  // roomIdは将来的にサーバーサイドでルーム情報の検証に使用予定
  // 現在はクライアントサイドでWebSocket経由でルーム情報を取得
  const { roomId: _roomId } = await params

  return <RoomPhaseControllerContainer />
}
