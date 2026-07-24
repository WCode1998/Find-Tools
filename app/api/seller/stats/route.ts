import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { fenToYuan } from '@/lib/constants';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: '请先登录' }, { status: 401 });

  const [tools, orders, withdrawnAgg] = await Promise.all([
    prisma.tool.findMany({
      where: { sellerId: user.id },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true, name: true, format: true, priceType: true, price: true,
        status: true, useCount: true, saleCount: true, ratingCount: true, ratingSum: true,
        publishedAt: true, createdAt: true,
      },
    }),
    prisma.order.findMany({
      where: { sellerId: user.id, status: 'PAID' },
      orderBy: { paidAt: 'desc' },
      take: 50,
      include: { tool: { select: { name: true } }, buyer: { select: { nickname: true, avatar: true } } },
    }),
    prisma.withdrawal.aggregate({ where: { userId: user.id, status: 'DONE' }, _sum: { amount: true } }),
  ]);

  const totalIncome = orders.reduce((s, o) => s + o.sellerIncome, 0);
  const totalUse = tools.reduce((s, t) => s + t.useCount, 0);
  const totalSales = tools.reduce((s, t) => s + t.saleCount, 0);

  return NextResponse.json({
    balance: fenToYuan(user.balance),
    totalIncome: fenToYuan(totalIncome),
    totalUse,
    totalSales,
    toolCount: tools.length,
    approvedCount: tools.filter((t) => t.status === 'APPROVED').length,
    tools,
    orders: orders.map((o) => ({
      id: o.id, amount: fenToYuan(o.amount), income: fenToYuan(o.sellerIncome),
      fee: fenToYuan(o.platformFee), toolName: o.tool.name, buyer: o.buyer, paidAt: o.paidAt,
    })),
  });
}
