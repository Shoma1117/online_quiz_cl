/**
 * Lobby Page
 *
 * ロビー画面のServer Component
 * LobbyContainerをインポートして配置
 *
 * @see docs/nextjs-basic-principle/part_2_container_presentational_pattern.md
 */

import { LobbyContainer } from './_containers/lobby/container'

export default function LobbyPage() {
  return <LobbyContainer />
}
