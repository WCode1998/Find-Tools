'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession } from '@/lib/store';
import { PLATFORM_NAME } from '@/lib/constants';
import { cn } from '@/lib/utils';

const NAV = [
  { href: '/', label: '首页' },
  { href: '/market', label: '工具市场' },
  { href: '/bounties', label: '悬赏广场' },
];

export default function Header() {
  const pathname = usePathname();
  const user = useSession((s) => s.user);

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur border-b border-stone-200">
      <div className="container-app flex h-14 items-center gap-3">
        <Link href="/" className="flex items-center gap-1.5 font-bold text-lg shrink-0">
          <span className="text-2xl">🐰</span>
          <span className="text-rabbit-600">{PLATFORM_NAME}</span>
        </Link>

        <nav className="hidden sm:flex items-center gap-1 ml-2">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={cn(
                'px-3 py-1.5 rounded-lg text-sm font-medium transition',
                pathname === n.href
                  ? 'bg-rabbit-50 text-rabbit-700'
                  : 'text-stone-600 hover:bg-stone-100',
              )}
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="flex-1" />

        {user ? (
          <>
            {user.role === 'ADMIN' && (
              <Link href="/admin" className="btn-outline hidden sm:inline-flex border-red-200 text-red-600">
                ⚙️ 管理后台
              </Link>
            )}
            <Link href="/seller" className="btn-outline hidden sm:inline-flex">
              🛠️ 卖家工作台
            </Link>
            <Link
              href="/account"
              className="flex items-center gap-1.5 rounded-full bg-stone-100 hover:bg-stone-200 px-2.5 py-1 text-sm"
            >
              <span className="text-lg leading-none">{user.avatar || '😊'}</span>
              <span className="hidden sm:inline max-w-[6rem] truncate">{user.nickname}</span>
            </Link>
          </>
        ) : (
          <Link href="/login" className="btn-primary">
            登录
          </Link>
        )}
      </div>

      {/* 移动端底部 tab 由 BottomTab 提供 */}
    </header>
  );
}
