import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

// 发起者选定承接者
export async function POST(req: Request, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: '请先登录' }, { status: 401 });
  const { bidId } = await req.json().catch(() => ({}));
  const bounty = await prisma.bounty.findUnique({ where: { id: params.id }, include: { bids: true } });
  if (!bounty) return NextResponse.json({ error: '悬赏不存在' }, { status: 404 });
  if (bounty.posterId !== user.id) return NextResponse.json({ error: '只有发起者可选定' }, { status: 403 });
  if (bounty.status !== 'OPEN') return NextResponse.json({ error: '该悬赏不可选定' }, { status: 400 });
  const bid = bounty.bids.find((b) => b.id === bidId);
  if (!bid) return NextResponse.json({ error: '投标不存在' }, { status: 400 });

  await prisma.$transaction([
    prisma.bounty.update({
      where: { id: params.id },
      data: { status: 'ASSIGNED', takerId: bid.bidderId },
    }),
    prisma.bid.update({ where: { id: bidId }, data: { accepted: true } }),
  ] as any);
  return NextResponse.json({ ok: true });
}
