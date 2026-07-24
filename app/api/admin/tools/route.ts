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
  const status = searchParams.get('status') || undefined;
  const q = searchParams.get('q')?.trim();
  const where: any = {};
  if (status && status !== 'all') where.status = status;
  if (q) where.OR = [{ name: { contains: q } }, { tagline: { contains: q } }];

  const items = await prisma.tool.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: 100,
    include: { seller: { select: { nickname: true, avatar: true } } },
  });
  return NextResponse.json({ items });
}
