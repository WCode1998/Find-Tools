'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { api } from '@/lib/store';
import { toast } from '@/components/Toaster';

export default function AdminArbitrate({ id }: { id: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const run = async (to: 'buyer' | 'taker') => {
    if (!confirm(to === 'buyer' ? '确认：赏金退还发起者？' : '确认：赏金结算给承接者？')) return;
    setBusy(true);
    try {
      const res = await api<{ message: string }>(`/api/admin/bounties/${id}/arbitrate`, { method: 'POST', json: { to } });
      toast(res.message);
      router.refresh();
    } catch (e: any) { toast(e.message, 'err'); }
    finally { setBusy(false); }
  };

  return (
    <div className="flex gap-2 mt-2">
      <button onClick={() => run('taker')} disabled={busy} className="btn-primary text-xs px-2 py-1">判承接者得</button>
      <button onClick={() => run('buyer')} disabled={busy} className="btn-outline text-xs px-2 py-1">判发起者退款</button>
    </div>
  );
}
