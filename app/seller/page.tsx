'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api, useSession } from '@/lib/store';
import { toast } from '@/components/Toaster';
import { FORMAT_META, PRICE_META, fenToYuan } from '@/lib/constants';
import { timeAgo } from '@/lib/utils';

type Stats = {
  balance: string; totalIncome: string; totalUse: number; totalSales: number;
  toolCount: number; approvedCount: number;
  tools: any[]; orders: any[];
};

export default function SellerPage() {
  const router = useRouter();
  const user = useSession((s) => s.user);
  const setUser = useSession((s) => s.setUser);
  const [stats, setStats] = useState<Stats | null>(null);
  const [tab, setTab] = useState<'tools' | 'income'>('tools');

  const load = () => api<Stats>('/api/seller/stats').then(setStats).catch((e) => toast(e.message, 'err'));
  useEffect(() => { if (user) load(); }, [user]);

  if (!user) {
    return (
      <div className="card p-8 text-center">
        <p className="text-stone-500">登录后查看卖家工作台</p>
        <Link href="/login" className="btn-primary mt-3">去登录</Link>
      </div>
    );
  }
  if (!stats) return <div className="card p-8 text-center text-stone-400">加载中...</div>;

  const takeDown = async (id: string) => {
    if (!confirm('确认下架该工具？')) return;
    try {
      await api(`/api/tools/${id}`, { method: 'PATCH', json: { status: 'TAKEN_DOWN' } });
      toast('已下架');
      load();
    } catch (e: any) { toast(e.message, 'err'); }
  };

  const withdraw = async () => {
    const v = prompt('提现金额（元，最低10）：');
    if (!v) return;
    try {
      const res = await api<{ message: string }>('/api/withdraw', { method: 'POST', json: { amountYuan: Number(v), method: 'WECHAT' } });
      toast(res.message);
      load();
      const m = await fetch('/api/me', { credentials: 'same-origin' }).then((r) => r.json());
      if (m?.user) setUser(m.user);
    } catch (e: any) { toast(e.message, 'err'); }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">🛠️ 卖家工作台</h1>
        <Link href="/seller/new-tool" className="btn-primary">📤 上架新工具</Link>
      </div>

      {/* 概览 */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Stat label="可提现余额" value={`¥${stats.balance}`} action={<button onClick={withdraw} className="text-xs text-rabbit-600">提现</button>} />
        <Stat label="累计收入" value={`¥${stats.totalIncome}`} />
        <Stat label="有效使用次数" value={String(stats.totalUse)} />
        <Stat label="工具数 / 已上架" value={`${stats.approvedCount}/${stats.toolCount}`} />
      </div>

      <div className="flex gap-2 border-b border-stone-200">
        {(['tools', 'income'] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`px-3 py-2 text-sm font-medium border-b-2 -mb-px ${tab === t ? 'border-rabbit-500 text-rabbit-600' : 'border-transparent text-stone-400'}`}>
            {t === 'tools' ? '我的工具' : '收入明细'}
          </button>
        ))}
      </div>

      {tab === 'tools' ? (
        <div className="space-y-2">
          {stats.tools.length === 0 ? (
            <div className="card p-8 text-center text-stone-400">
              还没有工具，<Link href="/seller/new-tool" className="text-rabbit-600">上架第一个 →</Link>
            </div>
          ) : stats.tools.map((t) => (
            <div key={t.id} className="card p-3 flex items-center gap-3">
              <span className="text-2xl">{FORMAT_META[t.format as keyof typeof FORMAT_META].icon}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <Link href={`/tools/${t.id}`} className="font-medium truncate hover:text-rabbit-600">{t.name}</Link>
                  {t.status === 'APPROVED' && <span className="chip bg-green-100 text-green-700">已上架</span>}
                  {t.status === 'PENDING' && <span className="chip bg-amber-100 text-amber-700">审核中</span>}
                  {t.status === 'TAKEN_DOWN' && <span className="chip bg-stone-200 text-stone-600">已下架</span>}
                </div>
                <div className="text-xs text-stone-500 mt-0.5">
                  {t.priceType === 'FIXED' ? `¥${fenToYuan(t.price)}` : PRICE_META[t.priceType as keyof typeof PRICE_META].label}
                  · {t.useCount} 次使用 · {t.saleCount} 销售 · {timeAgo(t.createdAt)}
                </div>
              </div>
              {t.status === 'APPROVED' && (
                <button onClick={() => takeDown(t.id)} className="btn-ghost text-xs">下架</button>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="card divide-y divide-stone-100">
          {stats.orders.length === 0 ? (
            <div className="p-8 text-center text-stone-400">暂无收入记录</div>
          ) : stats.orders.map((o) => (
            <div key={o.id} className="p-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xl">{o.buyer.avatar}</span>
                <div>
                  <div className="text-sm font-medium">{o.buyer.nickname} 购买「{o.toolName}」</div>
                  <div className="text-xs text-stone-400">{timeAgo(o.paidAt)} · 平台抽成 ¥{o.fee}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-rabbit-600 font-bold">+¥{o.income}</div>
                <div className="text-xs text-stone-400">实付 ¥{o.amount}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, action }: { label: string; value: string; action?: React.ReactNode }) {
  return (
    <div className="card p-3">
      <div className="text-xs text-stone-400">{label}</div>
      <div className="text-lg font-bold text-stone-800 mt-0.5">{value}</div>
      {action}
    </div>
  );
}
