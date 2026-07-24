'use client';

import { useEffect, useState } from 'react';

let pushFn: ((msg: string, kind?: 'ok' | 'err') => void) | null = null;
export function toast(msg: string, kind: 'ok' | 'err' = 'ok') {
  pushFn?.(msg, kind);
}

export default function Toaster() {
  const [msgs, setMsgs] = useState<{ id: number; msg: string; kind: string }[]>([]);

  useEffect(() => {
    pushFn = (msg, kind = 'ok') => {
      const id = Date.now() + Math.random();
      setMsgs((m) => [...m, { id, msg, kind }]);
      setTimeout(() => setMsgs((m) => m.filter((x) => x.id !== id)), 2600);
    };
    return () => { pushFn = null; };
  }, []);

  return (
    <div className="fixed inset-x-0 top-4 z-[100] flex flex-col items-center gap-2 pointer-events-none">
      {msgs.map((m) => (
        <div
          key={m.id}
          className={`pointer-events-auto rounded-lg px-4 py-2 text-sm text-white shadow-lg ${
            m.kind === 'err' ? 'bg-red-500' : 'bg-stone-800'
          }`}
        >
          {m.msg}
        </div>
      ))}
    </div>
  );
}
