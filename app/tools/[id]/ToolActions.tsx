'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import type { Tool } from '@prisma/client';
import { api, useSession } from '@/lib/store';
import { toast } from '@/components/Toaster';
import { fenToYuan } from '@/lib/constants';

export default function ToolActions({
  tool,
  purchased,
  loggedIn,
  isSeller,
}: {
  tool: Tool;
  purchased: boolean;
  loggedIn: boolean;
  isSeller: boolean;
}) {
  const router = useRouter();
  const setUser = useSession((s) => s.setUser);
  const user = useSession((s) => s.user);
  const [busy, setBusy] = useState(false);

  const recordUse = async () => {
    try { await api(`/api/tools/${tool.id}/use`, { method: 'POST' }); } catch {}
  };

  const handleUse = async () => {
    await recordUse();
    if (tool.format === 'WEB' && tool.webUrl) {
      router.refresh();
      return;
    }
    toast('已记录一次使用');
    router.refresh();
  };

  const handleBuy = async () => {
    if (!loggedIn) { router.push('/login'); return; }
    setBusy(true);
    try {
      const res = await api<{ order?: any; message: string; free?: boolean }>(`/api/orders`, {
        method: 'POST',
        json: { toolId: tool.id },
      });
      toast(res.message);
      // 刷新余额
      const me = await fetch('/api/me', { credentials: 'same-origin' }).then((r) => r.json());
      if (me?.user) setUser(me.user);
      router.refresh();
    } catch (e: any) {
      toast(e.message, 'err');
    } finally {
      setBusy(false);
    }
  };

  if (isSeller) {
    return (
      <div className="mt-4 space-y-2">
        <div className="text-sm text-stone-500 text-center py-2">这是你上架的工具</div>
        <Link href="/seller" className="btn-outline w-full">前往工作台管理</Link>
      </div>
    );
  }

  const free = tool.priceType === 'FREE' || tool.priceType === 'TIP';
  const canUse = free || purchased;

  return (
    <div className="mt-4 space-y-2">
      {canUse ? (
        <button onClick={handleUse} disabled={busy} className="btn-primary w-full text-base py-3">
          {tool.format === 'WEB' ? '🚀 立即使用' : '⬇️ 下载使用'}
        </button>
      ) : (
        <button onClick={handleBuy} disabled={busy} className="btn-primary w-full text-base py-3">
          {busy ? '支付中...' : `💳 立即购买 ¥${fenToYuan(tool.price)}`}
        </button>
      )}

      {tool.priceType === 'TIP' && canUse && (
        <p className="text-xs text-amber-600 text-center">随缘打赏：好用可在卖家工作台给作者打赏</p>
      )}
      {!loggedIn && !canUse && (
        <Link href="/login" className="btn-outline w-full">登录后购买</Link>
      )}
    </div>
  );
}
