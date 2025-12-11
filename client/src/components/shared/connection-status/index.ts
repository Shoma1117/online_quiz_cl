/**
 * ConnectionStatus Component
 *
 * @example
 * ```tsx
 * // layout.tsx
 * import { ConnectionStatusProvider } from '@/components/shared/connection-status'
 *
 * export default function RootLayout({ children }) {
 *   return (
 *     <html>
 *       <body>
 *         <ConnectionStatusProvider />
 *         {children}
 *       </body>
 *     </html>
 *   )
 * }
 * ```
 */
export { ConnectionStatusProvider } from './container'
export { ConnectionStatusDisplay } from './presentational'
