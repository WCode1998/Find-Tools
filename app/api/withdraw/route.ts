import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { fenToYuan } from '@/lib/constants';

// 提现：微信零钱(T+3) / 银行卡(T+1，单笔≥10元)。MVP 直接扣余额并标记为已完成。
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: '请先登录' }, { status: 401 });
  const { amountYuan, method } = await req.json().catch(() => ({}));
  const amount = Math.round(Number(amountYuan) * 100);
  if (!amount || amount < 1000) {
    return NextResponse.json({ error: '单笔提现需 ≥10 元' }, { status: 400 });
  }
  if (method !== 'WECHAT' && method !== 'BANK') {
    return NextResponse.json({ error: '请选择提现方式' }, { status: 400 });
  }
  if (user.balance < amount) {
    return NextResponse.json({ error: `余额不足，当前 ¥${fenToYuan(user.balance)}` }, { status: 400 });
  }

  await prisma.$transaction([
    prisma.user.update({ where: { id: user.id }, data: { balance: { decrement: amount } } }),
    prisma.withdrawal.create({ data: { userId: user.id, amount, method, status: 'PENDING' } }),
  ] as any);

  return NextResponse.json({
    ok: true,
    message: `提现申请已提交（¥${fenToYuan(amount)}），等待平台审核，${method === 'BANK' ? 'T+1 到账银行卡' : 'T+3 到账微信零钱'}`,
  });
}
