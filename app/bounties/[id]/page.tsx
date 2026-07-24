import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import { BOUNTY_CATEGORIES, BOUNTY_STATUS_META, fenToYuan } from '@/lib/constants';
import { countdown, timeAgo } from '@/lib/utils';
import { getCurrentUser } from '@/lib/auth';
import BountyActions from './BountyActions';

export const dynamic = 'force-dynamic';

export default async function BountyDetailPage({ params }: { params: { id: string } }) {
  const bounty = await prisma.bounty.findUnique({
    where: { id: params.id },
    include: {
      poster: { select: { id: true, nickname: true, avatar: true, buyerCredit: true } },
      taker: { select: { id: true, nickname: true, avatar: true, sellerCredit: true } },
      bids: {
        include: { bidder: { select: { id: true, nickname: true, avatar: true, sellerCredit: true } } },
        orderBy: { createdAt: 'asc' },
      },
    },
  });
  if (!bounty) notFound();

  const user = await getCurrentUser();
  const meta = BOUNTY_STATUS_META[bounty.status as keyof typeof BOUNTY_STATUS_META] ?? BOUNTY_STATUS_META.CLOSED;
  const catLabel = BOUNTY_CATEGORIES.find((c) => c.key === bounty.category)?.label ?? '其他';

  return (
    <div className="grid lg:grid-cols-[1fr_300px] gap-6">
      <div className="space-y-4">
        <nav className="text-sm text-stone-500">
          <Link href="/bounties" className="hover:text-rabbit-600">悬赏广场</Link> / <span>{catLabel}</span>
        </nav>

        <div className="card p-5">
          <div className="flex items-center gap-2 mb-2">
            <span className={`chip ${meta.cls}`}>{meta.label}</span>
            <span className="text-xs text-stone-400">{timeAgo(bounty.createdAt)}</span>
          </div>
          <h1 className="text-2xl font-bold">{bounty.title}</h1>
          <p className="text-stone-700 mt-3 whitespace-pre-wrap leading-relaxed">{bounty.description}</p>

          {bounty.deliverableUrl && (bounty.status === 'DELIVERED' || bounty.status === 'COMPLETED') && (
            <div className="mt-4 p-3 bg-green-50 rounded-lg">
              <div className="text-sm font-medium text-green-700">📦 交付物</div>
              <a href={bounty.deliverableUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-rabbit-600 break-all">
                {bounty.deliverableUrl} ↗
              </a>
            </div>
          )}
        </div>

        {/* 投标列表 */}
        <div className="card p-5">
          <h2 className="font-bold mb-3">投标方案（{bounty.bids.length}）</h2>
          {bounty.bids.length === 0 ? (
            <p className="text-sm text-stone-400 text-center py-4">还没有人投标，快来抢第一单</p>
          ) : (
            <ul className="space-y-3">
              {bounty.bids.map((b) => (
                <li key={b.id} className="flex gap-3 p-3 rounded-lg bg-stone-50">
                  <span className="text-xl">{b.bidder.avatar}</span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{b.bidder.nickname}</span>
                      <span className="text-xs text-stone-500">信用 {b.bidder.sellerCredit}</span>
                      {b.accepted && <span className="chip bg-green-100 text-green-700">已选定</span>}
                    </div>
                    <p className="text-sm text-stone-600 mt-1">{b.proposal}</p>
                    <div className="text-xs text-stone-400 mt-1">{timeAgo(b.createdAt)}</div>
                  </div>
                  {user?.id === bounty.posterId && bounty.status === 'OPEN' && (
                    <BountyActions mode="assign" bountyId={bounty.id} bidId={b.id} />
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* 右侧赏金卡片 */}
      <div className="space-y-4">
        <div className="card p-5 sticky top-20">
          <div className="text-stone-400 text-sm">赏金</div>
          <div className="text-4xl font-bold text-rabbit-600">¥{fenToYuan(bounty.reward)}</div>
          <div className="mt-3 text-sm space-y-1.5 text-stone-600">
            <div>📅 {bounty.status === 'OPEN' ? countdown(bounty.deadline) : `截止于 ${timeAgo(bounty.deadline)}`}</div>
            <div>🏷️ {catLabel}</div>
            <div>🛡️ 赏金已托管</div>
          </div>

          {bounty.status === 'OPEN' && user && user.id !== bounty.posterId && (
            <BountyActions mode="bid" bountyId={bounty.id} />
          )}
          {bounty.status === 'OPEN' && !user && (
            <Link href="/login" className="btn-primary w-full mt-4">登录后投标</Link>
          )}

          {bounty.status === 'ASSIGNED' && user && bounty.takerId === user.id && (
            <BountyActions mode="deliver" bountyId={bounty.id} />
          )}
          {bounty.status === 'DELIVERED' && user && user.id === bounty.posterId && (
            <BountyActions mode="accept" bountyId={bounty.id} />
          )}

          {user?.id === bounty.posterId && (bounty.status === 'OPEN' || bounty.status === 'ASSIGNED') && (
            <div className="mt-3 text-xs text-stone-400 text-center">你可以在投标列表中选定承接者</div>
          )}
        </div>

        <div className="card p-4">
          <div className="text-xs text-stone-400 mb-2">发起者</div>
          <div className="flex items-center gap-3">
            <span className="text-2xl">{bounty.poster.avatar}</span>
            <div>
              <div className="text-sm font-medium">{bounty.poster.nickname}</div>
              <div className="text-xs text-stone-500">买家信用 {bounty.poster.buyerCredit}</div>
            </div>
          </div>
          {bounty.taker && (
            <>
              <div className="text-xs text-stone-400 mt-3 mb-2">承接者</div>
              <div className="flex items-center gap-3">
                <span className="text-2xl">{bounty.taker.avatar}</span>
                <div>
                  <div className="text-sm font-medium">{bounty.taker.nickname}</div>
                  <div className="text-xs text-stone-500">卖家信用 {bounty.taker.sellerCredit}</div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
