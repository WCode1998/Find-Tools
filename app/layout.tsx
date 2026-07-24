import type { Metadata, Viewport } from 'next';
import './globals.css';
import Header from '@/components/Header';
import BottomTab from '@/components/BottomTab';
import SessionInit from '@/components/SessionInit';
import Toaster from '@/components/Toaster';
import { PLATFORM_NAME, PLATFORM_SLOGAN } from '@/lib/constants';

export const metadata: Metadata = {
  title: `${PLATFORM_NAME} · ${PLATFORM_SLOGAN}`,
  description: '面向下沉市场的轻量级实用工具交易与悬赏平台。几块钱解决你的小麻烦，或者赚点零花钱。',
};

export const viewport: Viewport = {
  themeColor: '#f97316',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>
        <SessionInit />
        <Toaster />
        <Header />
        <main className="container-app py-4 pb-20 sm:pb-8 min-h-[60vh]">{children}</main>
        <BottomTab />
      </body>
    </html>
  );
}
