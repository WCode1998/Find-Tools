import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

// 北极星指标：记录一次有效使用
export async function POST(_req: Request, { params }: { params: { id: string } }) {
  const tool = await prisma.tool.findUnique({ where: { id: params.id } });
  if (!tool || tool.status !== 'APPROVED') {
    return NextResponse.json({ error: '工具不可用' }, { status: 404 });
  }
  await prisma.tool.update({
    where: { id: params.id },
    data: { useCount: { increment: 1 } },
  });
  return NextResponse.json({ ok: true });
}
