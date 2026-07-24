'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/store';
import { toast } from '@/components/Toaster';
import StarInput from '@/components/StarInput';

export default function ReviewForm({ toolId, canReview }: { toolId: string; canReview: boolean }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [open, setOpen] = useState(false);
  const router = useRouter();
  if (!canReview) return null;

  if (!open) {
    return (
      <button onClick={() => setOpen(true)} className="btn-outline w-full mb-3">📝 我来评价</button>
    );
  }
  const submit = async () => {
    try {
      await api(`/api/tools/${toolId}/review`, { json: { rating, comment } });
      toast('评价成功');
      router.refresh();
      setOpen(false);
    } catch (e: any) { toast(e.message, 'err'); }
  };
  return (
    <div className="mb-4 p-3 rounded-lg bg-stone-50">
      <StarInput value={rating} onChange={setRating} />
      <textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder="说说使用感受..." className="input mt-2 h-16" />
      <div className="flex gap-2 mt-2">
        <button onClick={submit} className="btn-primary">提交评价</button>
        <button onClick={() => setOpen(false)} className="btn-ghost">取消</button>
      </div>
    </div>
  );
}
