import { NextResponse } from 'next/server';
import { sendCode } from '@/lib/auth';

const PHONE_RE = /^1[3-9]\d{9}$/;

export async function POST(req: Request) {
  const { phone } = await req.json().catch(() => ({}));
  if (!phone || !PHONE_RE.test(phone)) {
    return NextResponse.json({ error: '手机号格式不正确' }, { status: 400 });
  }
  try {
    await sendCode(phone);
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || '验证码发送失败' }, { status: 500 });
  }
}
