import Link from 'next/link';
import { prisma } from '@/lib/db';
import { fenToYuan } from '@/lib/constants';
import { timeAgo } from '@/lib/utils';
import WithdrawActions from './WithdrawActions';

export const dynamic = 'force-dynamic';

const FILTERS = [
  ['PENDING', '待审批'],
  ['DONE', '已通过'],
  ['FAILED', '已驳回'],
  ['all', '全部'],
];

export default async function AdminWithdrawalsPage({ searchParams }: { searchParams: { status?: string } }) {
  const status = searchParams.status || 'PENDING';
  const items = await prisma.withdrawal.findMany({
    where: status === 'all' ? {} : { status },
    orderBy: { createdAt: 'desc' },
    take: 100,
    include: { user: { select: { nickname: true, avatar: true, phone: true } } },
  });

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">💸 提现审批</h1>

      <div className="flex flex-wrap gap-1.5">
        {FILTERS.map(([k, l]) => (
          <Link key={k} href={`/admin/withdrawals?status=${k}`} className={`chip px-2.5 py-1 ${status === k ? 'bg-rabbit-500 text-white' : 'bg-stone-100 text-stone-600'}`}>{l}</Link>
        ))}
      </div>

      {items.length === 0 ? (
        <div className="card p-8 text-center text-stone-400">没有提现申请</div>
      ) : (
        <div className="space-y-2">
          {items.map((w) => (
            <div key={w.id} className="card p-3 flex items-center gap-3">
              <span className="text-2xl">{w.user.avatar}</span>
              <div className="flex-1 min-w-0">
                <div className="font-medium">{w.user.nickname} <span className="text-xs text-stone-400">{w.user.phone}</span></div>
                <div className="text-xs text-stone-500">
                  {w.method === 'BANK' ? '银行卡 T+1' : '微信零钱 T+3'} · {timeAgo(w.createdAt)} · 状态：{w.status}
                </div>
              </div>
              <div className="text-rabbit-600 font-bold">¥{fenToYuan(w.amount)}</div>
              {w.status === 'PENDING' && <WithdrawActions id={w.id} />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
