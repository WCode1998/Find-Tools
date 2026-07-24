import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const bounty = await prisma.bounty.findUnique({
    where: { id: params.id },
    include: {
      poster: { select: { id: true, nickname: true, avatar: true, buyerCredit: true } },
      taker: { select: { id: true, nickname: true, avatar: true, sellerCredit: true } },
      bids: {
        include: { bidder: { select: { id: true, nickname: true, avatar: true, sellerCredit: true } } },
        orderBy: { createdAt: 'asc' },
      },
    },
  });
  if (!bounty) return NextResponse.json({ error: '悬赏不存在' }, { status: 404 });
  return NextResponse.json({ bounty });
}
