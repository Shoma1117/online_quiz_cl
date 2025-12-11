/**
 * Toast Component
 *
 * @example
 * ```tsx
 * // layout.tsx
 * import { ToastProvider } from '@/components/shared/toast'
 *
 * export default function RootLayout({ children }) {
 *   return (
 *     <html>
 *       <body>
 *         {children}
 *         <ToastProvider />
 *       </body>
 *     </html>
 *   )
 * }
 * ```
 */
export { ToastProvider } from './container'
export { ToastContainer, ToastItem } from './presentational'
