import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: '请先登录' }, { status: 401 });
  const [posted, taken] = await Promise.all([
    prisma.bounty.findMany({
      where: { posterId: user.id },
      orderBy: { createdAt: 'desc' },
      select: { id: true, title: true, reward: true, status: true, deadline: true },
    }),
    prisma.bounty.findMany({
      where: { takerId: user.id },
      orderBy: { createdAt: 'desc' },
      select: { id: true, title: true, reward: true, status: true, deadline: true },
    }),
  ]);
  return NextResponse.json({ items: [...posted, ...taken] });
}
