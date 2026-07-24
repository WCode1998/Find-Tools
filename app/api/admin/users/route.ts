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
  const q = searchParams.get('q')?.trim();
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
  return NextResponse.json({ items: users });
}

// 调整信用分（低信用限制发布/承接，见 PRD 信用体系）
export async function PATCH(req: Request) {
  try {
    await requireAdmin();
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.status ?? 401 });
  }
  const { id, sellerCredit, buyerCredit, role } = await req.json().catch(() => ({}));
  const data: any = {};
  if (typeof sellerCredit === 'number') data.sellerCredit = Math.max(0, Math.min(100, sellerCredit));
  if (typeof buyerCredit === 'number') data.buyerCredit = Math.max(0, Math.min(100, buyerCredit));
  if (role && ['USER', 'SELLER', 'ADMIN'].includes(role)) data.role = role;
  const u = await prisma.user.update({ where: { id }, data });
  return NextResponse.json({ ok: true, user: { id: u.id, role: u.role, sellerCredit: u.sellerCredit, buyerCredit: u.buyerCredit } });
}
