import type { Metadata } from "next";
import { Geist, Geist_Mono, Rajdhani } from "next/font/google";
import "./globals.css";
import { WebSocketProvider } from "@/components/providers/websocket-provider";
import { AppShell } from "@/components/providers/app-shell";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const rajdhani = Rajdhani({
  variable: "--font-rajdhani",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Online Quiz",
  description: "インサイダーゲーム - 人狼系推理ゲーム",
};

/**
 * Root Layout (Server Component)
 *
 * Compositionパターン: WebSocketProvider (Client Component) の children に
 * Server Components を渡すことで、Client Bundleのサイズを最小化。
 *
 * @see docs/nextjs-basic-principle/part_2_composition_pattern.md
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${rajdhani.variable} antialiased`}
      >
        <WebSocketProvider>
          <AppShell>{children}</AppShell>
        </WebSocketProvider>
      </body>
    </html>
  );
}
