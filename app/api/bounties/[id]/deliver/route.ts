import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

// 承接者提交交付物
export async function POST(req: Request, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: '请先登录' }, { status: 401 });
  const { deliverableUrl } = await req.json().catch(() => ({}));
  const bounty = await prisma.bounty.findUnique({ where: { id: params.id } });
  if (!bounty) return NextResponse.json({ error: '悬赏不存在' }, { status: 404 });
  if (bounty.takerId !== user.id) return NextResponse.json({ error: '只有承接者可交付' }, { status: 403 });
  if (bounty.status !== 'ASSIGNED') return NextResponse.json({ error: '当前状态不可交付' }, { status: 400 });
  if (!deliverableUrl?.trim()) return NextResponse.json({ error: '请填写交付物链接' }, { status: 400 });

  await prisma.bounty.update({
    where: { id: params.id },
    data: { status: 'DELIVERED', deliverableUrl: deliverableUrl.trim().slice(0, 500) },
  });
  return NextResponse.json({ ok: true });
}
