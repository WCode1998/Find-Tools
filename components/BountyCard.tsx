import Link from 'next/link';
import type { Bounty, User } from '@prisma/client';
import { BOUNTY_STATUS_META, fenToYuan } from '@/lib/constants';
import { countdown } from '@/lib/utils';

type Props = { bounty: Bounty & { poster: Pick<User, 'nickname' | 'avatar'>; _count?: { bids: number } }; bids?: number };

export default function BountyCard({ bounty, bids }: Props) {
  const meta = BOUNTY_STATUS_META[bounty.status as keyof typeof BOUNTY_STATUS_META] ?? BOUNTY_STATUS_META.CLOSED;
  const bidCount = bids ?? bounty._count?.bids ?? 0;

  return (
    <Link href={`/bounties/${bounty.id}`} className="card p-4 hover:shadow-md transition flex flex-col gap-2">
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold text-stone-800 line-clamp-2">{bounty.title}</h3>
        <span className={`chip ${meta.cls} shrink-0`}>{meta.label}</span>
      </div>
      <p className="text-sm text-stone-500 line-clamp-2">{bounty.description}</p>
      <div className="flex items-center justify-between mt-1">
        <div className="text-rabbit-600 font-bold text-lg">💰 ¥{fenToYuan(bounty.reward)}</div>
        <div className="text-xs text-stone-500">
          {bounty.status === 'OPEN' ? countdown(bounty.deadline) : `投标 ${bidCount} 人`}
        </div>
      </div>
      <div className="flex items-center gap-1.5 text-xs text-stone-400 pt-2 border-t border-stone-100">
        <span>{bounty.poster.avatar}</span>
        <span>{bounty.poster.nickname}</span>
      </div>
    </Link>
  );
}
