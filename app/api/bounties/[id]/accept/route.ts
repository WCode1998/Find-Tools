import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { PLATFORM_FEE_RATE, fenToYuan } from '@/lib/constants';

// 发起者验收 → 赏金结算给承接者
export async function POST(req: Request, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: '请先登录' }, { status: 401 });
  const { accept } = await req.json().catch(() => ({}));
  const bounty = await prisma.bounty.findUnique({ where: { id: params.id } });
  if (!bounty) return NextResponse.json({ error: '悬赏不存在' }, { status: 404 });
  if (bounty.posterId !== user.id) return NextResponse.json({ error: '只有发起者可验收' }, { status: 403 });
  if (bounty.status !== 'DELIVERED') return NextResponse.json({ error: '当前状态不可验收' }, { status: 400 });

  if (!accept) {
    // 验收不通过 → 进入仲裁
    await prisma.bounty.update({ where: { id: params.id }, data: { status: 'DISPUTE' } });
    return NextResponse.json({ ok: true, message: '已申请平台仲裁' });
  }

  // 验收通过：托管赏金结算给承接者（平台抽成 15%）
  const fee = Math.round(bounty.reward * PLATFORM_FEE_RATE);
  const income = bounty.reward - fee;
  await prisma.$transaction([
    prisma.bounty.update({
      where: { id: params.id },
      data: { status: 'COMPLETED', completedAt: new Date() },
    }),
    prisma.user.update({
      where: { id: bounty.takerId! },
      data: { balance: { increment: income } },
    }),
  ] as any);

  return NextResponse.json({
    ok: true,
    message: `验收通过，已向承接者结算 ¥${fenToYuan(income)}`,
  });
}
