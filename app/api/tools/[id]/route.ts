import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const tool = await prisma.tool.findUnique({
    where: { id: params.id },
    include: {
      seller: { select: { id: true, nickname: true, avatar: true, sellerCredit: true } },
      reviews: { include: { user: { select: { nickname: true, avatar: true } } }, orderBy: { createdAt: 'desc' }, take: 20 },
    },
  });
  if (!tool || tool.status === 'REJECTED') {
    return NextResponse.json({ error: '工具不存在或已下架' }, { status: 404 });
  }
  // 非上架态仅卖家本人或管理员可见
  if (tool.status !== 'APPROVED') {
    const viewer = await getCurrentUser();
    if (!viewer || (viewer.id !== tool.sellerId && viewer.role !== 'ADMIN')) {
      return NextResponse.json({ error: '工具不存在或已下架' }, { status: 404 });
    }
  }
  return NextResponse.json({ tool });
}

// 卖家编辑/上下架
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: '请先登录' }, { status: 401 });
  const tool = await prisma.tool.findUnique({ where: { id: params.id } });
  if (!tool) return NextResponse.json({ error: '工具不存在' }, { status: 404 });
  if (tool.sellerId !== user.id && user.role !== 'ADMIN') {
    return NextResponse.json({ error: '无权操作' }, { status: 403 });
  }
  const body = await req.json().catch(() => ({}));
  const allowed = ['name', 'tagline', 'description', 'instructions', 'price', 'priceType', 'webUrl', 'fileUrl', 'status'];
  const data: any = {};
  for (const k of allowed) if (k in body) data[k] = body[k];
  const updated = await prisma.tool.update({ where: { id: params.id }, data });
  return NextResponse.json({ ok: true, tool: updated });
}
