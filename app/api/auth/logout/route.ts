import { NextResponse } from 'next/server';
import { getCurrentUser, clearSessionCookie } from '@/lib/auth';

export async function POST() {
  const user = await getCurrentUser();
  // 清除 cookie 即可；服务端 session 自然过期
  clearSessionCookie();
  return NextResponse.json({ ok: true });
}
