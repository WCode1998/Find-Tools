'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { api } from '@/lib/store';
import { toast } from '@/components/Toaster';

export default function WithdrawActions({ id }: { id: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const run = async (action: 'approve' | 'reject') => {
    setBusy(true);
    try {
      const res = await api<{ message: string }>(`/api/admin/withdrawals/${id}`, { method: 'PATCH', json: { action } });
      toast(res.message);
      router.refresh();
    } catch (e: any) { toast(e.message, 'err'); }
    finally { setBusy(false); }
  };

  return (
    <div className="flex gap-1 shrink-0">
      <button onClick={() => run('approve')} disabled={busy} className="btn-primary text-xs px-2 py-1">通过</button>
      <button onClick={() => run('reject')} disabled={busy} className="btn-outline text-xs px-2 py-1 text-red-600">驳回</button>
    </div>
  );
}
