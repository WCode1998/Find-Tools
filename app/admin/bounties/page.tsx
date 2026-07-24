import Link from 'next/link';
import { prisma } from '@/lib/db';
import { BOUNTY_STATUS_META, fenToYuan } from '@/lib/constants';
import { countdown, timeAgo } from '@/lib/utils';
import AdminArbitrate from './AdminArbitrate';

export const dynamic = 'force-dynamic';

const FILTERS = [
  ['DISPUTE', '仲裁中'],
  ['OPEN', '悬赏中'],
  ['DELIVERED', '待验收'],
  ['COMPLETED', '已完成'],
  ['all', '全部'],
];

export default async function AdminBountiesPage({ searchParams }: { searchParams: { status?: string } }) {
  const status = searchParams.status || 'DISPUTE';
  const items = await prisma.bounty.findMany({
    where: status === 'all' ? {} : { status },
    orderBy: { createdAt: 'desc' },
    take: 50,
    include: {
      poster: { select: { nickname: true, avatar: true } },
      taker: { select: { nickname: true, avatar: true } },
      _count: { select: { bids: true } },
    },
  });

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">⚖️ 悬赏仲裁</h1>

      <div className="flex flex-wrap gap-1.5">
        {FILTERS.map(([k, l]) => (
          <Link key={k} href={`/admin/bounties?status=${k}`} className={`chip px-2.5 py-1 ${status === k ? 'bg-rabbit-500 text-white' : 'bg-stone-100 text-stone-600'}`}>{l}</Link>
        ))}
      </div>

      {items.length === 0 ? (
        <div className="card p-8 text-center text-stone-400">没有匹配的悬赏</div>
      ) : (
        <div className="space-y-2">
          {items.map((b) => {
            const meta = BOUNTY_STATUS_META[b.status as keyof typeof BOUNTY_STATUS_META];
            return (
              <div key={b.id} className="card p-3">
                <div className="flex items-start justify-between gap-2">
                  <Link href={`/bounties/${b.id}`} className="font-medium hover:text-rabbit-600 line-clamp-1">{b.title}</Link>
                  <span className={`chip ${meta.cls} shrink-0`}>{meta.label}</span>
                </div>
                <div className="text-xs text-stone-500 mt-1 flex flex-wrap gap-x-3">
                  <span>💰 ¥{fenToYuan(b.reward)}</span>
                  <span>发起：{b.poster.avatar} {b.poster.nickname}</span>
                  {b.taker && <span>承接：{b.taker.avatar} {b.taker.nickname}</span>}
                  <span>{timeAgo(b.createdAt)}</span>
                  {b.status === 'OPEN' && <span>{countdown(b.deadline)}</span>}
                </div>
                {b.status === 'DISPUTE' && (
                  <div className="mt-2 pt-2 border-t border-stone-100">
                    {b.deliverableUrl && (
                      <a href={b.deliverableUrl} target="_blank" rel="noreferrer" className="text-xs text-rabbit-600">查看交付物 ↗</a>
                    )}
                    <AdminArbitrate id={b.id} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
