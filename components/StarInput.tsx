'use client';

import { useState } from 'react';

export default function StarInput({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const [hover, setHover] = useState(0);
  const cur = hover || value;
  return (
    <div className="flex gap-1 text-2xl" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          key={i}
          type="button"
          onMouseEnter={() => setHover(i)}
          onClick={() => onChange(i)}
          className={i <= cur ? 'text-amber-400' : 'text-stone-300'}
        >
          ★
        </button>
      ))}
    </div>
  );
}
