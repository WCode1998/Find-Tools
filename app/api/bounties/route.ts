import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { BOUNTY_CATEGORIES, yuanToFen } from '@/lib/constants';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status');
  const category = searchParams.get('category');
  const sort = searchParams.get('sort') || 'new';
  const page = Math.max(1, Number(searchParams.get('page') || '1'));
  const pageSize = 18;

  const where: any = {};
  if (status && status !== 'all') where.status = status;
  if (category && category !== 'all') where.category = category;

  const orderBy =
    sort === 'reward' ? { reward: 'desc' as const }
    : sort === 'deadline' ? { deadline: 'asc' as const }
    : { createdAt: 'desc' as const };

  const [items, total] = await Promise.all([
    prisma.bounty.findMany({
      where,
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        poster: { select: { nickname: true, avatar: true } },
        _count: { select: { bids: true } },
      },
    }),
    prisma.bounty.count({ where }),
  ]);

  return NextResponse.json({ items, total, page, pageSize, hasMore: page * pageSize < total });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: '请先登录' }, { status: 401 });
  if (user.buyerCredit < 40) {
    return NextResponse.json({ error: '信用分过低，暂无法发布悬赏' }, { status: 403 });
  }
  const { title, description, category, rewardYuan, days } = await req.json().catch(() => ({}));
  if (!title || !description) return NextResponse.json({ error: '请填写标题与描述' }, { status: 400 });
  if (!BOUNTY_CATEGORIES.find((c) => c.key === category)) {
    return NextResponse.json({ error: '请选择分类' }, { status: 400 });
  }
  const reward = yuanToFen(Number(rewardYuan) || 0);
  if (reward < 500) return NextResponse.json({ error: '赏金最低 5 元' }, { status: 400 });
  if (user.balance < reward) {
    return NextResponse.json({ error: `余额不足托管赏金，当前 ¥${(user.balance/100).toFixed(2)}` }, { status: 400 });
  }
  const d = Number(days);
  if (d < 3 || d > 15) return NextResponse.json({ error: '截止时间需 3-15 天' }, { status: 400 });

  // 托管赏金：扣减发起者余额
  const bounty = await prisma.$transaction([
    prisma.user.update({ where: { id: user.id }, data: { balance: { decrement: reward } } }),
    prisma.bounty.create({
      data: {
        title: title.slice(0, 60),
        description: description.slice(0, 2000),
        category,
        reward,
        deadline: new Date(Date.now() + d * 86400_000),
        posterId: user.id,
        escrowed: true,
      },
    }),
  ] as any);

  return NextResponse.json({ id: bounty[1].id });
}
