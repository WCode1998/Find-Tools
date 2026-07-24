'use client';

// 前端会话状态（轻量，避免引入完整状态管理）
import { create } from 'zustand';

export type SessionUser = {
  id: string;
  phone: string;
  nickname: string;
  avatar: string | null;
  role: string;
  sellerCredit: number;
  buyerCredit: number;
  balance: number;
};

type Store = {
  user: SessionUser | null;
  setUser: (u: SessionUser | null) => void;
  logout: () => void;
};

export const useSession = create<Store>((set) => ({
  user: null,
  setUser: (u) => set({ user: u }),
  logout: () => set({ user: null }),
}));

// 提供给客户端的 fetch 封装，携带 cookie
export async function api<T = any>(
  input: string,
  init?: RequestInit & { json?: unknown },
): Promise<T> {
  const headers: Record<string, string> = { ...(init?.headers as any) };
  let body = init?.body;
  if (init?.json !== undefined) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(init.json);
  }
  const res = await fetch(input, { ...init, headers, body, credentials: 'same-origin' });
  const text = await res.text();
  let data: any = null;
  if (text) {
    try { data = JSON.parse(text); } catch { data = text; }
  }
  if (!res.ok) {
    const msg = data?.error || data || `请求失败 (${res.status})`;
    throw new Error(typeof msg === 'string' ? msg : '请求失败');
  }
  return data as T;
}
