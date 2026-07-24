'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api, useSession } from '@/lib/store';
import { toast } from '@/components/Toaster';
import { FORMAT_META, fenToYuan } from '@/lib/constants';
import { timeAgo } from '@/lib/utils';

type Purchased = { id: string; amount: number; paidAt: string; tool: { id: string; name: string; format: string; webUrl: string | null } };
type MyBounty = { id: string; title: string; reward: number; status: string; deadline: string };

export default function AccountPage() {
  const router = useRouter();
  const { user, setUser, logout } = useSession();
  const [tab, setTab] = useState<'purchased' | 'bounties' | 'settings'>('purchased');
  const [purchased, setPurchased] = useState<Purchased[]>([]);
  const [myBounties, setMyBounties] = useState<MyBounty[]>([]);

  const load = async () => {
    try {
      const [p, b] = await Promise.all([
        api<{ items: Purchased[] }>('/api/account/purchased'),
        api<{ items: MyBounty[] }>('/api/account/my-bounties'),
      ]);
      setPurchased(p.items);
      setMyBounties(b.items);
    } catch (e: any) { toast(e.message, 'err'); }
  };
  useEffect(() => { if (user) load(); }, [user]);

  if (!user) {
    return (
      <div className="card p-8 text-center">
        <p className="text-stone-500">登录后查看个人中心</p>
        <Link href="/login" className="btn-primary mt-3">去登录</Link>
      </div>
    );
  }

  const doLogout = async () => {
    await api('/api/auth/logout', { method: 'POST' }).catch(() => {});
    setUser(null);
    toast('已退出登录');
    router.push('/');
  };

  return (
    <div className="space-y-4">
      <div className="card p-5 flex items-center gap-4">
        <span className="text-5xl">{user.avatar}</span>
        <div className="flex-1">
          <h1 className="text-lg font-bold">{user.nickname}</h1>
          <div className="text-sm text-stone-500">{user.phone}</div>
          <div className="text-xs text-stone-400 mt-1">买家信用 {user.buyerCredit} · 卖家信用 {user.sellerCredit}</div>
        </div>
        <div className="text-right">
          <div className="text-xs text-stone-400">余额</div>
          <div className="text-lg font-bold text-rabbit-600">¥{fenToYuan(user.balance)}</div>
        </div>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
        {[
          { href: '/market', icon: '🛒', label: '逛市场' },
          { href: '/seller', icon: '🛠️', label: '卖工具' },
          { href: '/bounties/new', icon: '📝', label: '发悬赏' },
          { href: '/seller/new-tool', icon: '📤', label: '上架' },
          { href: '/help', icon: '❓', label: '帮助反馈' },
        ].map((a) => (
          <Link key={a.href} href={a.href} className="card flex flex-col items-center py-3 hover:bg-rabbit-50/40">
            <span className="text-2xl">{a.icon}</span>
            <span className="text-xs text-stone-600 mt-1">{a.label}</span>
          </Link>
        ))}
      </div>

      <div className="flex gap-2 border-b border-stone-200">
        {(['purchased', 'bounties', 'settings'] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`px-3 py-2 text-sm font-medium border-b-2 -mb-px ${tab === t ? 'border-rabbit-500 text-rabbit-600' : 'border-transparent text-stone-400'}`}>
            {t === 'purchased' ? '已购工具' : t === 'bounties' ? '我的悬赏' : '账号设置'}
          </button>
        ))}
      </div>

      {tab === 'purchased' && (
        <div className="space-y-2">
          {purchased.length === 0 ? (
            <div className="card p-8 text-center text-stone-400">
              还没有购买记录<br />
              <Link href="/market" className="text-rabbit-600">去逛逛 →</Link>
            </div>
          ) : purchased.map((o) => (
            <div key={o.id} className="card p-3 flex items-center gap-3">
              <span className="text-2xl">{FORMAT_META[o.tool.format as keyof typeof FORMAT_META].icon}</span>
              <div className="flex-1">
                <Link href={`/tools/${o.tool.id}`} className="font-medium hover:text-rabbit-600">{o.tool.name}</Link>
                <div className="text-xs text-stone-400">{timeAgo(o.paidAt)} · ¥{fenToYuan(o.amount)}</div>
              </div>
              <Link href={`/tools/${o.tool.id}`} className="btn-outline text-xs">去使用</Link>
            </div>
          ))}
        </div>
      )}

      {tab === 'bounties' && (
        <div className="space-y-2">
          {myBounties.length === 0 ? (
            <div className="card p-8 text-center text-stone-400">
              还没有发布悬赏<br />
              <Link href="/bounties/new" className="text-rabbit-600">发个悬赏 →</Link>
            </div>
          ) : myBounties.map((b) => (
            <Link key={b.id} href={`/bounties/${b.id}`} className="card p-3 flex items-center gap-3">
              <div className="flex-1">
                <div className="font-medium truncate">{b.title}</div>
                <div className="text-xs text-stone-400">{b.status} · ¥{fenToYuan(b.reward)}</div>
              </div>
              <span className="text-stone-400">→</span>
            </Link>
          ))}
        </div>
      )}

      {tab === 'settings' && (
        <div className="card p-5 space-y-3">
          <div>
            <label className="label">昵称</label>
            <input className="input" defaultValue={user.nickname} />
          </div>
          <button className="btn-outline" disabled>修改头像（即将开放）</button>
          <div className="pt-3 border-t border-stone-100">
            <button onClick={doLogout} className="btn-outline text-red-600 border-red-200">退出登录</button>
          </div>
        </div>
      )}
    </div>
  );
}
