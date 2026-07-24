'use client';

import { useEffect } from 'react';
import { useSession } from '@/lib/store';

// 客户端启动：拉取当前会话写入 store
export default function SessionInit() {
  const setUser = useSession((s) => s.setUser);
  useEffect(() => {
    fetch('/api/me', { credentials: 'same-origin' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setUser(d.user))
      .catch(() => {});
  }, [setUser]);
  return null;
}
