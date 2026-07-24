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
  const status = searchParams.get('status') || 'PENDING';
  const items = await prisma.withdrawal.findMany({
    where: status === 'all' ? {} : { status },
    orderBy: { createdAt: 'desc' },
    take: 100,
    include: { user: { select: { nickname: true, avatar: true, phone: true } } },
  });
  return NextResponse.json({ items });
}
