import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: '请先登录' }, { status: 401 });
  const items = await prisma.order.findMany({
    where: { buyerId: user.id, status: 'PAID' },
    orderBy: { paidAt: 'desc' },
    take: 100,
    include: { tool: { select: { id: true, name: true, format: true, webUrl: true } } },
  });
  return NextResponse.json({ items });
}
