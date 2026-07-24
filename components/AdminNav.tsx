'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

const NAV = [
  { href: '/admin', label: '概览', icon: '📊' },
  { href: '/admin/tools', label: '工具审核', icon: '🛠️' },
  { href: '/admin/bounties', label: '悬赏仲裁', icon: '⚖️' },
  { href: '/admin/withdrawals', label: '提现审批', icon: '💸' },
  { href: '/admin/users', label: '用户管理', icon: '👥' },
];

export default function AdminNav() {
  const pathname = usePathname();
  return (
    <nav className="flex sm:flex-col gap-1 sm:sticky sm:top-20 self-start">
      {NAV.map((n) => {
        const active = pathname === n.href;
        return (
          <Link
            key={n.href}
            href={n.href}
            className={cn(
              'flex items-center gap-2 px-3 py-2 rounded-lg text-sm whitespace-nowrap',
              active ? 'bg-rabbit-500 text-white' : 'text-stone-600 hover:bg-stone-100',
            )}
          >
            <span>{n.icon}</span>
            {n.label}
          </Link>
        );
      })}
    </nav>
  );
}
