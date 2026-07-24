import Link from 'next/link';
import { prisma } from '@/lib/db';
import { fenToYuan } from '@/lib/constants';
import { timeAgo } from '@/lib/utils';
import UserActions from './UserActions';

export const dynamic = 'force-dynamic';

const ROLE_META: Record<string, { label: string; cls: string }> = {
  ADMIN: { label: '管理员', cls: 'bg-red-100 text-red-700' },
  SELLER: { label: '卖家', cls: 'bg-blue-100 text-blue-700' },
  USER: { label: '买家', cls: 'bg-stone-100 text-stone-600' },
};

export default async function AdminUsersPage({ searchParams }: { searchParams: { q?: string } }) {
  const q = searchParams.q?.trim();
  const where: any = {};
  if (q) where.OR = [{ phone: { contains: q } }, { nickname: { contains: q } }];

  const users = await prisma.user.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: 100,
    select: {
      id: true, phone: true, nickname: true, avatar: true, role: true,
      sellerCredit: true, buyerCredit: true, balance: true, createdAt: true,
      _count: { select: { tools: true, bountiesPosted: true } },
    },
  });

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">👥 用户管理</h1>

      <form className="flex gap-2">
        <input name="q" defaultValue={q} placeholder="搜索手机号/昵称..." className="input max-w-xs" />
        <button className="btn-outline">搜索</button>
      </form>

      <div className="space-y-2">
        {users.map((u) => {
          const r = ROLE_META[u.role] ?? ROLE_META.USER;
          return (
            <div key={u.id} className="card p-3 flex items-center gap-3">
              <span className="text-2xl">{u.avatar}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium">{u.nickname}</span>
                  <span className={`chip ${r.cls}`}>{r.label}</span>
                </div>
                <div className="text-xs text-stone-500 mt-0.5">
                  {u.phone} · 余额 ¥{fenToYuan(u.balance)} · 卖家信用 {u.sellerCredit} · 买家信用 {u.buyerCredit}
                  · 工具 {u._count.tools} · 发悬赏 {u._count.bountiesPosted} · {timeAgo(u.createdAt)}
                </div>
              </div>
              <UserActions id={u.id} role={u.role} sellerCredit={u.sellerCredit} buyerCredit={u.buyerCredit} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
