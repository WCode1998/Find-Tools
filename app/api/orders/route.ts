import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { PLATFORM_FEE_RATE, NEW_SELLER_FREE_COUNT, fenToYuan } from '@/lib/constants';

// 购买 / 模拟支付。MVP 用「余额」模拟微信支付：直接扣款并结算。
// 接入真实微信支付时，将本接口拆分为：预下单(返回prepay) + 回调(webhook) 结算。
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: '请先登录' }, { status: 401 });
  const { toolId, amountYuan, method = 'mock' } = await req.json().catch(() => ({}));

  const tool = await prisma.tool.findUnique({
    where: { id: toolId },
    include: { seller: true },
  });
  if (!tool || tool.status !== 'APPROVED') {
    return NextResponse.json({ error: '工具不可购买' }, { status: 400 });
  }
  if (tool.sellerId === user.id) {
    return NextResponse.json({ error: '不能购买自己的工具' }, { status: 400 });
  }

  // 免费/打赏类：无需付款，直接记录使用
  if (tool.priceType === 'FREE' || tool.priceType === 'TIP') {
    return NextResponse.json({
      ok: true,
      free: true,
      message: tool.priceType === 'TIP' ? '随缘打赏，先免费使用' : '免费工具，直接使用',
    });
  }

  // 固定价格：模拟支付
  const amount = tool.price; // 分
  if (user.balance < amount) {
    return NextResponse.json({
      error: `余额不足，当前余额 ¥${fenToYuan(user.balance)}，请先充值`,
    }, { status: 400 });
  }
  const sellerApprovedCount = await prisma.tool.count({
    where: { sellerId: tool.sellerId, status: 'APPROVED' },
  });
  const feeRate = sellerApprovedCount <= NEW_SELLER_FREE_COUNT ? 0 : PLATFORM_FEE_RATE;
  const fee = Math.round(amount * feeRate);
  const income = amount - fee;

  // 余额支付（模拟微信零钱）
  const [buyer, order] = await prisma.$transaction([
    prisma.user.update({
      where: { id: user.id },
      data: { balance: { decrement: amount } },
    }),
    prisma.order.create({
      data: {
        buyerId: user.id,
        sellerId: tool.sellerId,
        toolId: tool.id,
        amount,
        platformFee: fee,
        sellerIncome: income,
        status: 'PAID',
        paidAt: new Date(),
      },
    }),
    prisma.user.update({
      where: { id: tool.sellerId },
      data: { balance: { increment: income } },
    }),
    prisma.tool.update({
      where: { id: tool.id },
      data: { saleCount: { increment: 1 } },
    }),
  ] as any);

  return NextResponse.json({
    ok: true,
    order: { id: order.id, amount: fenToYuan(amount), sellerIncome: fenToYuan(income) },
    message: `支付成功，已扣款 ¥${fenToYuan(amount)}`,
  });
}
