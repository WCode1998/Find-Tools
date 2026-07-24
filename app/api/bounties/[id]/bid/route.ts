import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

// 投标承接
export async function POST(req: Request, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: '请先登录' }, { status: 401 });
  const { proposal } = await req.json().catch(() => ({}));
  if (!proposal || proposal.trim().length < 5) {
    return NextResponse.json({ error: '请简要说明你的方案（至少5字）' }, { status: 400 });
  }
  const bounty = await prisma.bounty.findUnique({ where: { id: params.id } });
  if (!bounty) return NextResponse.json({ error: '悬赏不存在' }, { status: 404 });
  if (bounty.posterId === user.id) return NextResponse.json({ error: '不能承接自己的悬赏' }, { status: 400 });
  if (bounty.status !== 'OPEN') return NextResponse.json({ error: '该悬赏已不可承接' }, { status: 400 });
  if (user.sellerCredit < 40) return NextResponse.json({ error: '信用分过低，暂无法承接' }, { status: 403 });

  const exist = await prisma.bid.findFirst({
    where: { bountyId: params.id, bidderId: user.id },
  }).catch(() => null);
  if (exist) return NextResponse.json({ error: '你已经投标了' }, { status: 400 });

  await prisma.bid.create({
    data: { bountyId: params.id, bidderId: user.id, proposal: proposal.trim().slice(0, 500) },
  });
  return NextResponse.json({ ok: true });
}
