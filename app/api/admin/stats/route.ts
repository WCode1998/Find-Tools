import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { fenToYuan } from '@/lib/constants';

export async function GET() {
  try {
    await requireAdmin();
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.status ?? 401 });
  }

  const [
    toolCount, pendingCount, approvedCount,
    userCount, sellerCount,
    openBounties, disputeBounties, completedBounties,
    paidOrders, pendingWithdrawals, takenDownCount,
  ] = await Promise.all([
    prisma.tool.count(),
    prisma.tool.count({ where: { status: 'PENDING' } }),
    prisma.tool.count({ where: { status: 'APPROVED' } }),
    prisma.user.count(),
    prisma.user.count({ where: { role: 'SELLER' } }),
    prisma.bounty.count({ where: { status: 'OPEN' } }),
    prisma.bounty.count({ where: { status: 'DISPUTE' } }),
    prisma.bounty.count({ where: { status: 'COMPLETED' } }),
    prisma.order.findMany({ where: { status: 'PAID' }, select: { amount: true, platformFee: true } }),
    prisma.withdrawal.findMany({ where: { status: 'PENDING' }, select: { amount: true } }),
    prisma.tool.count({ where: { status: 'TAKEN_DOWN' } }),
  ]);

  const gmv = paidOrders.reduce((s, o) => s + o.amount, 0);
  const feeIncome = paidOrders.reduce((s, o) => s + o.platformFee, 0);
  const pendingWithdraw = pendingWithdrawals.reduce((s, w) => s + w.amount, 0);

  // 北极星：累计有效使用次数
  const useAgg = await prisma.tool.aggregate({ _sum: { useCount: true } });

  return NextResponse.json({
    tools: { total: toolCount, pending: pendingCount, approved: approvedCount, takenDown: takenDownCount },
    users: { total: userCount, sellers: sellerCount },
    bounties: { open: openBounties, dispute: disputeBounties, completed: completedBounties },
    gmv: fenToYuan(gmv),
    feeIncome: fenToYuan(feeIncome),
    pendingWithdraw: fenToYuan(pendingWithdraw),
    totalUse: useAgg._sum.useCount ?? 0,
  });
}
