'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, useSession } from '@/lib/store';
import { toast } from '@/components/Toaster';

export default function BountyActions({
  mode,
  bountyId,
  bidId,
}: {
  mode: 'bid' | 'assign' | 'deliver' | 'accept';
  bountyId: string;
  bidId?: string;
}) {
  const router = useRouter();
  const setUser = useSession((s) => s.setUser);
  const [open, setOpen] = useState(false);
  const [proposal, setProposal] = useState('');
  const [url, setUrl] = useState('');
  const [busy, setBusy] = useState(false);

  const reset = () => { setBusy(false); setOpen(false); setProposal(''); setUrl(''); };

  const refreshMe = async () => {
    try {
      const m = await fetch('/api/me', { credentials: 'same-origin' }).then((r) => r.json());
      if (m?.user) setUser(m.user);
    } catch {}
  };

  const run = async (path: string, body: any) => {
    setBusy(true);
    try {
      const res = await api<{ message?: string; ok?: boolean }>(`/api/bounties/${bountyId}/${path}`, {
        method: 'POST',
        json: body,
      });
      toast(res.message || '操作成功');
      await refreshMe();
      router.refresh();
      reset();
    } catch (e: any) {
      toast(e.message, 'err');
      setBusy(false);
    }
  };

  if (mode === 'bid') {
    if (!open) return <button onClick={() => setOpen(true)} className="btn-primary w-full mt-4">🙋 我要接单</button>;
    return (
      <div className="mt-4 space-y-2">
        <textarea className="input h-24" value={proposal} onChange={(e) => setProposal(e.target.value)} placeholder="简要说明你的方案、预计工期" />
        <div className="flex gap-2">
          <button onClick={() => run('bid', { proposal })} disabled={busy} className="btn-primary flex-1">{busy ? '提交中...' : '提交方案'}</button>
          <button onClick={reset} className="btn-ghost">取消</button>
        </div>
      </div>
    );
  }

  if (mode === 'assign') {
    return <button onClick={() => run('assign', { bidId })} disabled={busy} className="btn-outline text-xs">选定</button>;
  }

  if (mode === 'deliver') {
    if (!open) return <button onClick={() => setOpen(true)} className="btn-primary w-full mt-4">📦 提交交付物</button>;
    return (
      <div className="mt-4 space-y-2">
        <input className="input" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="交付物链接（网盘/在线工具地址）" />
        <div className="flex gap-2">
          <button onClick={() => run('deliver', { deliverableUrl: url })} disabled={busy} className="btn-primary flex-1">{busy ? '提交中...' : '提交交付'}</button>
          <button onClick={reset} className="btn-ghost">取消</button>
        </div>
      </div>
    );
  }

  if (mode === 'accept') {
    return (
      <div className="mt-4 space-y-2">
        <button onClick={() => run('accept', { accept: true })} disabled={busy} className="btn-primary w-full">✅ 验收通过并结算</button>
        <button onClick={() => run('accept', { accept: false })} disabled={busy} className="btn-outline w-full">❌ 不通过，申请仲裁</button>
      </div>
    );
  }

  return null;
}
