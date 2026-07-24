'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';

export default function MarketClient() {
  const router = useRouter();
  const sp = useSearchParams();
  const [q, setQ] = useState(sp.get('q') || '');
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const u = new URLSearchParams(sp.toString());
        if (q) u.set('q', q); else u.delete('q');
        router.push(`/market?${u.toString()}`);
      }}
      className="flex gap-2 mb-3"
    >
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="搜工具、搜问题、搜格式..."
        className="input"
      />
      <button className="btn-primary">搜索</button>
    </form>
  );
}
