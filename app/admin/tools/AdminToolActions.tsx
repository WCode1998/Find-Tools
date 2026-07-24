'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { api } from '@/lib/store';
import { toast } from '@/components/Toaster';

export default function AdminToolActions({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const act = async (next: string, reason?: string) => {
    setBusy(true);
    try {
      await api(`/api/admin/tools/${id}`, { method: 'PATCH', json: { status: next, rejectReason: reason } });
      toast('操作成功');
      router.refresh();
    } catch (e: any) { toast(e.message, 'err'); }
    finally { setBusy(false); }
  };

  const reject = async () => {
    const r = prompt('驳回原因（可选）：') || '内容不合规';
    await act('REJECTED', r);
  };

  return (
    <div className="flex gap-1 shrink-0">
      {status === 'PENDING' && (
        <>
          <button onClick={() => act('APPROVED')} disabled={busy} className="btn-primary text-xs px-2 py-1">通过</button>
          <button onClick={reject} disabled={busy} className="btn-outline text-xs px-2 py-1 text-red-600">驳回</button>
        </>
      )}
      {status === 'APPROVED' && (
        <button onClick={() => act('TAKEN_DOWN')} disabled={busy} className="btn-outline text-xs px-2 py-1 text-red-600">下架</button>
      )}
      {(status === 'TAKEN_DOWN' || status === 'REJECTED') && (
        <button onClick={() => act('APPROVED')} disabled={busy} className="btn-outline text-xs px-2 py-1">恢复上架</button>
      )}
    </div>
  );
}
