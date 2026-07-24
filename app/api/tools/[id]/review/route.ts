import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: '请先登录' }, { status: 401 });
  const { rating, comment } = await req.json().catch(() => ({}));
  const r = Number(rating);
  if (!r || r < 1 || r > 5) return NextResponse.json({ error: '请选择评分' }, { status: 400 });

  const tool = await prisma.tool.findUnique({ where: { id: params.id } });
  if (!tool) return NextResponse.json({ error: '工具不存在' }, { status: 404 });

  try {
    await prisma.review.create({
      data: { toolId: params.id, userId: user.id, rating: r, comment: (comment || '').slice(0, 300) || null },
    });
    await prisma.tool.update({
      where: { id: params.id },
      data: { ratingSum: { increment: r }, ratingCount: { increment: 1 } },
    });
  } catch (e: any) {
    if (String(e.message).includes('Unique')) {
      return NextResponse.json({ error: '你已经评价过了' }, { status: 400 });
    }
    throw e;
  }
  return NextResponse.json({ ok: true });
}
