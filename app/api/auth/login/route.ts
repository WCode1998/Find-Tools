import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { verifyCode, comparePassword, createSession, setSessionCookie } from '@/lib/auth';

const PHONE_RE = /^1[3-9]\d{9}$/;

const AVATARS = ['🐰', '🐹', '🦔', '🐼', '🐨', '🦝', '🐻', '🦦'];

// 统一登录：手机号 + 验证码（主）；附带密码登录（demo 账号）
export async function POST(req: Request) {
  const { phone, code, password, nickname } = (await req.json().catch(() => ({}))) as {
    phone?: string;
    code?: string;
    password?: string;
    nickname?: string;
  };

  if (!phone || !PHONE_RE.test(phone)) {
    return NextResponse.json({ error: '手机号格式不正确' }, { status: 400 });
  }

  let user = await prisma.user.findUnique({ where: { phone } });

  // 鉴权方式一：验证码
  if (code) {
    if (!verifyCode(phone, code)) {
      return NextResponse.json({ error: '验证码错误或已过期' }, { status: 400 });
    }
  } else if (password) {
    // 鉴权方式二：密码（仅当用户已存在）
    if (!user || !user.passwordHash || !(await comparePassword(password, user.passwordHash))) {
      return NextResponse.json({ error: '手机号或密码错误' }, { status: 400 });
    }
  } else {
    return NextResponse.json({ error: '请提供验证码或密码' }, { status: 400 });
  }

  // 自动注册
  if (!user) {
    user = await prisma.user.create({
      data: {
        phone,
        nickname: nickname?.trim() || `兔子用户${phone.slice(-4)}`,
        avatar: AVATARS[Math.floor(Math.random() * AVATARS.length)],
        buyerCredit: 60,
        sellerCredit: 60,
      },
    });
  }

  const { token, expiresAt } = await createSession(user.id);
  setSessionCookie(token, expiresAt);

  return NextResponse.json({
    user: {
      id: user.id,
      phone: user.phone,
      nickname: user.nickname,
      avatar: user.avatar,
      role: user.role,
      sellerCredit: user.sellerCredit,
      buyerCredit: user.buyerCredit,
      balance: user.balance,
    },
  });
}
