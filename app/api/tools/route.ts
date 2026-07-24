import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { FORMAT_LIST, PRICE_RANGES } from '@/lib/constants';
import { getCurrentUser } from '@/lib/auth';
import { yuanToFen } from '@/lib/constants';
import { jsonStringifyArray } from '@/lib/utils';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get('q')?.trim() || '';
  const format = searchParams.get('format');
  const tag = searchParams.get('tag');
  const price = searchParams.get('price');
  const sort = searchParams.get('sort') || 'new';
  const page = Math.max(1, Number(searchParams.get('page') || '1'));
  const pageSize = 24;

  const where: any = { status: 'APPROVED' };
  if (q) {
    where.OR = [
      { name: { contains: q } },
      { tagline: { contains: q } },
      { description: { contains: q } },
    ];
  }
  if (format && FORMAT_LIST.includes(format as any)) where.format = format;
  if (tag) where.funcTags = { contains: `"${tag}"` };
  if (price) {
    const r = PRICE_RANGES.find((x) => x.key === price);
    if (r) {
      if (r.key === 'free') {
        where.OR = [{ priceType: 'FREE' }, { priceType: 'TIP' }];
      } else {
        where.priceType = 'FIXED';
        where.price = { gte: r.min, lte: r.max === Infinity ? undefined : r.max };
        if (r.max === Infinity) delete where.price.lte;
      }
    }
  }

  const orderBy =
    sort === 'hot' ? [{ useCount: 'desc' as const }, { saleCount: 'desc' as const }]
    : sort === 'sales' ? { saleCount: 'desc' as const }
    : { publishedAt: 'desc' as const };

  const [items, total] = await Promise.all([
    prisma.tool.findMany({
      where,
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { seller: { select: { nickname: true, avatar: true } } },
    }),
    prisma.tool.count({ where }),
  ]);

  return NextResponse.json({
    items,
    total,
    page,
    pageSize,
    hasMore: page * pageSize < total,
  });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: '请先登录' }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const { name, tagline, description, format, funcTags, priceType, priceYuan, webUrl, fileUrl, instructions, coverUrls } = body;

  if (!name || !tagline || !description || !format) {
    return NextResponse.json({ error: '请补全必填项' }, { status: 400 });
  }
  if (tagline.length > 50) return NextResponse.json({ error: '一句话介绍限 50 字' }, { status: 400 });
  if (name.length > 30) return NextResponse.json({ error: '工具名称限 30 字' }, { status: 400 });

  const price = priceType === 'FIXED' ? yuanToFen(Number(priceYuan) || 0) : 0;
  if (priceType === 'FIXED' && (price < 100 || price > 9900)) {
    return NextResponse.json({ error: '固定价格需在 1-99 元之间' }, { status: 400 });
  }
  if (!Array.isArray(funcTags) || funcTags.length === 0 || funcTags.length > 3) {
    return NextResponse.json({ error: '请选择 1-3 个功能标签' }, { status: 400 });
  }

  const tool = await prisma.tool.create({
    data: {
      name,
      tagline,
      description,
      sellerId: user.id,
      format,
      funcTags: jsonStringifyArray(funcTags),
      coverUrls: jsonStringifyArray(coverUrls?.slice(0, 3) ?? []),
      priceType,
      price,
      webUrl: webUrl || null,
      fileUrl: fileUrl || null,
      instructions: instructions || null,
      status: 'PENDING', // 需平台审核（PRD 要求：自动扫描 + 人工抽检）
      publishedAt: new Date(),
    },
  });

  return NextResponse.json({ id: tool.id, status: 'PENDING' });
}
