import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { PLATFORM_FEE_RATE, fenToYuan } from '@/lib/constants';

// 仲裁：toBuyer（赏金退给发起者）/ toTaker（赏金结算给承接者）
export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    await requireAdmin();
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.status ?? 401 });
  }
  const { to } = await req.json().catch(() => ({})); // 'buyer' | 'taker'
  const bounty = await prisma.bounty.findUnique({ where: { id: params.id } });
  if (!bounty) return NextResponse.json({ error: '悬赏不存在' }, { status: 404 });
  if (bounty.status !== 'DISPUTE') return NextResponse.json({ error: '该悬赏不在仲裁中' }, { status: 400 });

  if (to === 'buyer') {
    // 退还发起者
    await prisma.$transaction([
      prisma.bounty.update({ where: { id: params.id }, data: { status: 'CLOSED' } }),
      prisma.user.update({ where: { id: bounty.posterId }, data: { balance: { increment: bounty.reward } } }),
    ] as any);
    return NextResponse.json({ ok: true, message: `仲裁完成：赏金 ¥${fenToYuan(bounty.reward)} 退还发起者` });
  }

  if (to === 'taker') {
    if (!bounty.takerId) return NextResponse.json({ error: '无承接者' }, { status: 400 });
    const fee = Math.round(bounty.reward * PLATFORM_FEE_RATE);
    const income = bounty.reward - fee;
    await prisma.$transaction([
      prisma.bounty.update({ where: { id: params.id }, data: { status: 'COMPLETED', completedAt: new Date() } }),
      prisma.user.update({ where: { id: bounty.takerId }, data: { balance: { increment: income } } }),
    ] as any);
    return NextResponse.json({ ok: true, message: `仲裁完成：赏金 ¥${fenToYuan(income)} 结算给承接者` });
  }

  return NextResponse.json({ error: '请指定仲裁方向' }, { status: 400 });
}
