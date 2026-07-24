'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { api } from '@/lib/store';
import { toast } from '@/components/Toaster';

export default function UserActions({
  id, role, sellerCredit, buyerCredit,
}: { id: string; role: string; sellerCredit: number; buyerCredit: number }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const adjust = async (field: 'sellerCredit' | 'buyerCredit', delta: number) => {
    setBusy(true);
    try {
      await api('/api/admin/users', {
        method: 'PATCH',
        json: { id, [field]: (field === 'sellerCredit' ? sellerCredit : buyerCredit) + delta },
      });
      toast('已调整');
      router.refresh();
    } catch (e: any) { toast(e.message, 'err'); }
    finally { setBusy(false); }
  };

  const setRole = async (newRole: string) => {
    setBusy(true);
    try {
      await api('/api/admin/users', { method: 'PATCH', json: { id, role: newRole } });
      toast('角色已更新');
      router.refresh();
    } catch (e: any) { toast(e.message, 'err'); }
    finally { setBusy(false); }
  };

  return (
    <div className="flex flex-col gap-1 items-end shrink-0">
      <div className="flex gap-1">
        <button onClick={() => adjust('sellerCredit', -10)} disabled={busy} className="btn-ghost text-xs px-1.5 py-0.5" title="降卖家信用 10">卖-10</button>
        <button onClick={() => adjust('buyerCredit', -10)} disabled={busy} className="btn-ghost text-xs px-1.5 py-0.5" title="降买家信用 10">买-10</button>
      </div>
      {role !== 'ADMIN' && (
        <button onClick={() => setRole(role === 'SELLER' ? 'USER' : 'SELLER')} disabled={busy} className="btn-outline text-xs px-2 py-0.5">
          {role === 'SELLER' ? '取消卖家' : '设为卖家'}
        </button>
      )}
    </div>
  );
}
