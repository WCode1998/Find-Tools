import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';

export async function GET(req: Request) {
  try {
    await requireAdmin();
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.status ?? 401 });
  }
  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status') || 'DISPUTE';
  const items = await prisma.bounty.findMany({
    where: status === 'all' ? {} : { status },
    orderBy: { createdAt: 'desc' },
    take: 50,
    include: {
      poster: { select: { nickname: true, avatar: true } },
      taker: { select: { nickname: true, avatar: true } },
      _count: { select: { bids: true } },
    },
  });
  return NextResponse.json({ items });
}
