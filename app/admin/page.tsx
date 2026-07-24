import { prisma } from '@/lib/db';
import { fenToYuan } from '@/lib/constants';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

type Stats = Awaited<ReturnType<typeof fetchStats>>;
async function fetchStats() {
  const [
    pending, approved, takenDown, users, sellers,
    openB, disputeB, doneB, paidOrders, pendWithdraw, useAgg,
  ] = await Promise.all([
    prisma.tool.count({ where: { status: 'PENDING' } }),
    prisma.tool.count({ where: { status: 'APPROVED' } }),
    prisma.tool.count({ where: { status: 'TAKEN_DOWN' } }),
    prisma.user.count(),
    prisma.user.count({ where: { role: 'SELLER' } }),
    prisma.bounty.count({ where: { status: 'OPEN' } }),
    prisma.bounty.count({ where: { status: 'DISPUTE' } }),
    prisma.bounty.count({ where: { status: 'COMPLETED' } }),
    prisma.order.findMany({ where: { status: 'PAID' }, select: { amount: true, platformFee: true } }),
    prisma.withdrawal.findMany({ where: { status: 'PENDING' }, select: { amount: true } }),
    prisma.tool.aggregate({ _sum: { useCount: true } }),
  ]);
  return {
    pending, approved, takenDown, users, sellers, openB, disputeB, doneB,
    gmv: fenToYuan(paidOrders.reduce((s, o) => s + o.amount, 0)),
    fee: fenToYuan(paidOrders.reduce((s, o) => s + o.platformFee, 0)),
    pendWithdraw: fenToYuan(pendWithdraw.reduce((s, w) => s + w.amount, 0)),
    use: useAgg._sum.useCount ?? 0,
  };
}

export default async function AdminHome() {
  const s = await fetchStats();
  return (
    <div className="space-y-5">
      <h1 className="text-xl font-bold">📊 平台概览</h1>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Tile label="待审核工具" value={s.pending} href="/admin/tools?status=PENDING" warn={s.pending > 0} />
        <Tile label="已上架工具" value={s.approved} href="/admin/tools?status=APPROVED" />
        <Tile label="已下架" value={s.takenDown} href="/admin/tools?status=TAKEN_DOWN" />
        <Tile label="累计有效使用" value={s.use} hint="北极星指标" />
        <Tile label="GMV（成交额）" value={`¥${s.gmv}`} />
        <Tile label="平台抽成收入" value={`¥${s.fee}`} />
        <Tile label="待处理提现" value={`¥${s.pendWithdraw}`} href="/admin/withdrawals" warn={s.pendWithdraw !== '0.00'} />
        <Tile label="待仲裁悬赏" value={s.disputeB} href="/admin/bounties?status=DISPUTE" warn={s.disputeB > 0} />
        <Tile label="总用户数" value={s.users} href="/admin/users" />
        <Tile label="卖家数" value={s.sellers} href="/admin/users" />
        <Tile label="进行中悬赏" value={s.openB} href="/admin/bounties?status=OPEN" />
        <Tile label="已完成悬赏" value={s.doneB} href="/admin/bounties?status=COMPLETED" />
      </div>

      <div className="card p-5">
        <h2 className="font-bold mb-3">⚡ 待办</h2>
        <ul className="space-y-2 text-sm">
          <TodoItem label="工具审核" count={s.pending} href="/admin/tools?status=PENDING" />
          <TodoItem label="悬赏仲裁" count={s.disputeB} href="/admin/bounties?status=DISPUTE" />
          <TodoItem label="提现审批" count={s.pendWithdraw !== '0.00' ? '¥' + s.pendWithdraw : 0} href="/admin/withdrawals" />
        </ul>
      </div>
    </div>
  );
}

function Tile({ label, value, hint, href, warn }: { label: string; value: any; hint?: string; href?: string; warn?: boolean }) {
  const inner = (
    <div className={`card p-3 ${warn ? 'border-amber-300 bg-amber-50/40' : ''} ${href ? 'hover:shadow-md transition' : ''}`}>
      <div className="text-xs text-stone-400">{label}</div>
      <div className="text-lg font-bold text-stone-800 mt-0.5">{value}</div>
      {hint && <div className="text-[10px] text-stone-400 mt-0.5">{hint}</div>}
    </div>
  );
  return href ? <Link href={href}>{inner}</Link> : inner;
}

function TodoItem({ label, count, href }: { label: string; count: any; href: string }) {
  const has = count !== 0 && count !== '0';
  return (
    <li className="flex items-center justify-between">
      <span>{label}</span>
      <span className="flex items-center gap-2">
        <span className={`chip ${has ? 'bg-amber-100 text-amber-700' : 'bg-stone-100 text-stone-400'}`}>{count}</span>
        <Link href={href} className="text-rabbit-600 text-xs">处理 →</Link>
      </span>
    </li>
  );
}
