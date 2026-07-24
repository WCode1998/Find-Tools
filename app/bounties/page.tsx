import Link from 'next/link';
import { prisma } from '@/lib/db';
import { BOUNTY_CATEGORIES, BOUNTY_STATUS_META } from '@/lib/constants';
import BountyCard from '@/components/BountyCard';
import { fenToYuan } from '@/lib/constants';
import { countdown } from '@/lib/utils';

export const dynamic = 'force-dynamic';

type SP = { status?: string; category?: string; sort?: string };

export default async function BountiesPage({ searchParams }: { searchParams: SP }) {
  const { status = 'all', category = 'all', sort = 'new' } = searchParams;
  const where: any = {};
  if (status !== 'all') where.status = status;
  if (category !== 'all') where.category = category;
  const orderBy =
    sort === 'reward' ? { reward: 'desc' as const }
    : sort === 'deadline' ? { deadline: 'asc' as const }
    : { createdAt: 'desc' as const };

  const items = await prisma.bounty.findMany({
    where,
    orderBy,
    take: 30,
    include: { poster: { select: { nickname: true, avatar: true } }, _count: { select: { bids: true } } },
  });

  const buildHref = (patch: Partial<SP>) => {
    const sp = new URLSearchParams();
    const merged = { status, category, sort, ...patch };
    for (const [k, v] of Object.entries(merged)) if (v && v !== 'all') sp.set(k, String(v));
    return `/bounties?${sp.toString()}`;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">💰 悬赏广场</h1>
        <Link href="/bounties/new" className="btn-primary">📝 发布悬赏</Link>
      </div>

      {/* 筛选 */}
      <div className="flex flex-wrap gap-2 text-sm">
        <Filter chips={[['all', '全部'], ['OPEN', '悬赏中'], ['ASSIGNED', '已承接'], ['DELIVERED', '待验收'], ['COMPLETED', '已解决']]} active={status} field="status" buildHref={buildHref} />
        <span className="text-stone-300">|</span>
        <Filter chips={[['all', '全部分类'], ...BOUNTY_CATEGORIES.map((c) => [c.key, c.label] as [string, string])]} active={category} field="category" buildHref={buildHref} />
      </div>
      <div className="flex gap-2 text-sm">
        <span className="text-stone-400">排序：</span>
        {[['new', '最新'], ['reward', '赏金高'], ['deadline', '快截止']].map(([k, l]) => (
          <Link key={k} href={buildHref({ sort: k })} className={sort === k ? 'text-rabbit-600' : 'text-stone-500'}>{l}</Link>
        ))}
      </div>

      {items.length === 0 ? (
        <div className="card p-10 text-center text-stone-400">
          还没有悬赏任务<br />
          <Link href="/bounties/new" className="text-rabbit-600">发第一个悬赏 →</Link>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {items.map((b) => <BountyCard key={b.id} bounty={b as any} />)}
        </div>
      )}
    </div>
  );
}

function Filter({ chips, active, field, buildHref }: { chips: [string, string][]; active: string; field: string; buildHref: (p: Partial<SP>) => string }) {
  return (
    <div className="flex flex-wrap gap-1">
      {chips.map(([k, l]) => (
        <Link
          key={k}
          href={buildHref({ [field]: k } as any)}
          className={`px-2.5 py-1 rounded-full text-xs ${active === k ? 'bg-rabbit-500 text-white' : 'bg-stone-100 text-stone-600'}`}
        >
          {l}
        </Link>
      ))}
    </div>
  );
}
