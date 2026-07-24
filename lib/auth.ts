import { cookies } from 'next/headers';
import { randomBytes } from 'crypto';
import bcrypt from 'bcryptjs';
import { prisma } from './db';
import { sendSmsCode, verifyCode } from './sms';

export const SESSION_COOKIE = 'rt_session';
const SESSION_TTL_DAYS = 30;

// 验证码发送（异步，对接真实短信服务商）
export async function sendCode(phone: string): Promise<void> {
  await sendSmsCode(phone);
}

export { verifyCode };

// ============ 密码 ============

export async function hashPassword(plain: string) {
  return bcrypt.hash(plain, 10);
}
export async function comparePassword(plain: string, hash: string) {
  return bcrypt.compare(plain, hash);
}

// ============ 会话 ============

export function newToken() {
  return randomBytes(32).toString('hex');
}

export async function createSession(userId: string) {
  const token = newToken();
  const expiresAt = new Date(Date.now() + SESSION_TTL_DAYS * 86400000);
  await prisma.session.create({ data: { userId, token, expiresAt } });
  return { token, expiresAt };
}

export async function setSessionCookie(token: string, expires: Date) {
  cookies().set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    expires,
    path: '/',
  });
}

export function clearSessionCookie() {
  cookies().delete(SESSION_COOKIE);
}

export async function getCurrentUser() {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const session = await prisma.session.findUnique({
    where: { token },
    include: { user: true },
  });
  if (!session) return null;
  if (session.expiresAt.getTime() < Date.now()) {
    await prisma.session.delete({ where: { id: session.id } }).catch(() => {});
    return null;
  }
  return session.user;
}

export async function requireUser(redirect = '/login') {
  const user = await getCurrentUser();
  if (!user) {
    const { redirect: rdr } = await import('next/navigation');
    rdr(redirect);
  }
  return user!;
}

// 管理员守卫：非 ADMIN 抛错（API 用），返回当前管理员
export async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user) throw new HttpError(401, '请先登录');
  if (user.role !== 'ADMIN') throw new HttpError(403, '无管理员权限');
  return user;
}

export class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

