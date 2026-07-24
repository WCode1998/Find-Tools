'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

const TABS = [
  { href: '/', label: '广场', icon: '🏠' },
  { href: '/market', label: '工具', icon: '🛒' },
  { href: '/bounties', label: '悬赏', icon: '💰' },
  { href: '/account', label: '我的', icon: '👤' },
];

export default function BottomTab() {
  const pathname = usePathname();
  return (
    <nav className="sm:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-stone-200 flex">
      {TABS.map((t) => {
        const active = pathname === t.href;
        return (
          <Link
            key={t.href}
            href={t.href}
            className={cn(
              'flex-1 flex flex-col items-center py-2 text-xs',
              active ? 'text-rabbit-600' : 'text-stone-500',
            )}
          >
            <span className="text-lg leading-none">{t.icon}</span>
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
