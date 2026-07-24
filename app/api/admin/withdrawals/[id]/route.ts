import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { fenToYuan } from '@/lib/constants';

// 审批提现：approve → DONE / reject → FAILED 并退款
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    await requireAdmin();
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.status ?? 401 });
  }
  const { action } = await req.json().catch(() => ({}));
  const w = await prisma.withdrawal.findUnique({ where: { id: params.id } });
  if (!w) return NextResponse.json({ error: '记录不存在' }, { status: 404 });
  if (w.status !== 'PENDING') return NextResponse.json({ error: '该记录已处理' }, { status: 400 });

  if (action === 'approve') {
    await prisma.withdrawal.update({ where: { id: params.id }, data: { status: 'DONE' } });
    return NextResponse.json({ ok: true, message: `已通过，¥${fenToYuan(w.amount)} 将到账` });
  }
  if (action === 'reject') {
    await prisma.$transaction([
      prisma.withdrawal.update({ where: { id: params.id }, data: { status: 'FAILED' } }),
      prisma.user.update({ where: { id: w.userId }, data: { balance: { increment: w.amount } } }),
    ] as any);
    return NextResponse.json({ ok: true, message: `已驳回，¥${fenToYuan(w.amount)} 已退回余额` });
  }
  return NextResponse.json({ error: '未知操作' }, { status: 400 });
}
