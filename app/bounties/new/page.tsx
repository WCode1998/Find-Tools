'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { api, useSession } from '@/lib/store';
import { toast } from '@/components/Toaster';
import { BOUNTY_CATEGORIES } from '@/lib/constants';

export default function NewBountyPage() {
  const router = useRouter();
  const user = useSession((s) => s.user);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('calc');
  const [reward, setReward] = useState(10);
  const [days, setDays] = useState(7);
  const [busy, setBusy] = useState(false);

  if (!user) {
    return (
      <div className="card p-8 text-center">
        <p className="text-stone-500">发布悬赏需要先登录</p>
        <Link href="/login" className="btn-primary mt-3">去登录</Link>
      </div>
    );
  }

  const submit = async () => {
    if (title.trim().length < 5) return toast('标题至少 5 字', 'err');
    if (description.trim().length < 10) return toast('描述至少 10 字', 'err');
    if (reward < 5) return toast('赏金最低 5 元', 'err');
    if (user.balance < reward * 100) return toast('余额不足以托管赏金', 'err');
    setBusy(true);
    try {
      const res = await api<{ id: string }>('/api/bounties', { method: 'POST', json: { title, description, category, rewardYuan: reward, days } });
      toast('发布成功，赏金已托管');
      const me = await fetch('/api/me', { credentials: 'same-origin' }).then((r) => r.json());
      if (me?.user) useSession.setState({ user: me.user });
      router.push(`/bounties/${res.id}`);
    } catch (e: any) {
      toast(e.message, 'err');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto space-y-4">
      <h1 className="text-xl font-bold">📝 发布悬赏</h1>
      <div className="card p-5 space-y-4">
        <div>
          <label className="label">需求标题</label>
          <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="例如：求一个自动算快递费的Excel" maxLength={60} />
        </div>
        <div>
          <label className="label">详细需求</label>
          <textarea className="input h-32" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="说清你的需求、输入输出、希望的形式..." maxLength={2000} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">分类</label>
            <select className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
              {BOUNTY_CATEGORIES.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
            </select>
          </div>
          <div>
            <label className="label">赏金（元）</label>
            <input type="number" className="input" value={reward} min={5} onChange={(e) => setReward(Number(e.target.value))} />
          </div>
        </div>
        <div>
          <label className="label">截止时间（{days} 天）</label>
          <input type="range" className="w-full" min={3} max={15} value={days} onChange={(e) => setDays(Number(e.target.value))} />
          <div className="flex justify-between text-xs text-stone-400"><span>3天</span><span>15天</span></div>
        </div>
        <div className="text-sm bg-amber-50 text-amber-700 rounded-lg p-3">
          💡 赏金 ¥{reward} 将由平台托管，验收通过后结算给承接者（平台抽成 15%）。当前余额 ¥{(user.balance / 100).toFixed(2)}。
        </div>
        <button onClick={submit} disabled={busy} className="btn-primary w-full py-3">{busy ? '提交中...' : '确认发布（托管赏金）'}</button>
      </div>
    </div>
  );
}
