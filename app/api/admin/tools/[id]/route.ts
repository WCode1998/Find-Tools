import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';

// 审核：通过 / 驳回 / 下架 / 恢复
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    await requireAdmin();
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.status ?? 401 });
  }
  const { status, rejectReason } = await req.json().catch(() => ({}));
  const allowed = ['APPROVED', 'REJECTED', 'TAKEN_DOWN', 'PENDING'];
  if (!allowed.includes(status)) {
    return NextResponse.json({ error: '非法状态' }, { status: 400 });
  }
  const tool = await prisma.tool.update({
    where: { id: params.id },
    data: {
      status,
      rejectReason: status === 'REJECTED' ? (rejectReason || '内容不合规') : null,
      publishedAt: status === 'APPROVED' ? new Date() : undefined,
    },
  });
  return NextResponse.json({ ok: true, status: tool.status });
}
