import Link from 'next/link';
import { prisma } from '@/lib/db';
import {
  FORMAT_LIST,
  FORMAT_META,
  FUNC_TAG_META,
  PLATFORM_NAME,
  PLATFORM_SLOGAN,
  PLATFORM_SUB,
  FUNC_TAG_LIST,
} from '@/lib/constants';
import ToolCard from '@/components/ToolCard';
import BountyCard from '@/components/BountyCard';
import { fenToYuan } from '@/lib/constants';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [hotTools, latestBounties, topSellers] = await Promise.all([
    prisma.tool.findMany({
      where: { status: 'APPROVED' },
      orderBy: [{ useCount: 'desc' }, { saleCount: 'desc' }],
      take: 6,
      include: { seller: { select: { nickname: true, avatar: true } } },
    }),
    prisma.bounty.findMany({
      where: { status: 'OPEN' },
      orderBy: { createdAt: 'desc' },
      take: 3,
      include: {
        poster: { select: { nickname: true, avatar: true } },
        _count: { select: { bids: true } },
      },
    }),
    prisma.user.findMany({
      where: { role: { in: ['SELLER', 'ADMIN'] } },
      orderBy: { sellerCredit: 'desc' },
      take: 5,
      select: { id: true, nickname: true, avatar: true, sellerCredit: true },
    }),
  ]);

  // 卖家工具数与销量
  const sellerStats = await prisma.tool.groupBy({
    by: ['sellerId'],
    where: { sellerId: { in: topSellers.map((s) => s.id) }, status: 'APPROVED' },
    _sum: { saleCount: true, useCount: true },
    _count: { _all: true },
  });
  const statMap = new Map(sellerStats.map((s) => [s.sellerId, s]));

  return (
    <div className="space-y-8">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-rabbit-500 to-rabbit-600 text-white px-6 py-10 sm:py-14">
        <div className="absolute -right-6 -top-6 text-[8rem] opacity-20 select-none">🐰</div>
        <div className="relative">
          <h1 className="text-2xl sm:text-4xl font-bold flex items-center gap-2">
            <span>🐰</span> {PLATFORM_SLOGAN}
          </h1>
          <p className="mt-2 text-white/90">{PLATFORM_SUB}</p>

          <form action="/market" className="mt-5 flex gap-2 max-w-xl">
            <input
              name="q"
              type="text"
              placeholder="搜工具、搜问题、搜格式..."
              className="flex-1 rounded-xl bg-white text-stone-800 px-4 py-3 outline-none"
            />
            <button className="rounded-xl bg-stone-900 px-5 py-3 font-medium hover:bg-stone-800">搜索</button>
          </form>

          {/* 分类快捷入口 */}
          <div className="mt-5 flex flex-wrap gap-2">
            {FORMAT_LIST.map((f) => (
              <Link
                key={f}
                href={`/market?format=${f}`}
                className="chip bg-white/20 hover:bg-white/30 text-white px-3 py-1.5"
              >
                {FORMAT_META[f].icon} {FORMAT_META[f].label.replace('在线', '').replace('工具', '')}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 功能标签快捷入口 */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-bold">按需求找</h2>
        </div>
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
          {FUNC_TAG_LIST.map((t) => (
            <Link
              key={t}
              href={`/market?tag=${t}`}
              className="card flex flex-col items-center justify-center py-3 hover:border-rabbit-300 hover:bg-rabbit-50/40"
            >
              <span className="text-2xl">{FUNC_TAG_META[t].icon}</span>
              <span className="text-xs text-stone-600 mt-1">{FUNC_TAG_META[t].label}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* 热门工具 */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-bold flex items-center gap-1.5">🔥 热门工具</h2>
          <Link href="/market" className="text-sm text-rabbit-600">查看全部 →</Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 gap-3">
          {hotTools.map((t) => (
            <ToolCard key={t.id} tool={t as any} />
          ))}
        </div>
      </section>

      {/* 最新悬赏 */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-bold flex items-center gap-1.5">💰 最新悬赏</h2>
          <Link href="/bounties" className="text-sm text-rabbit-600">悬赏广场 →</Link>
        </div>
        {latestBounties.length === 0 ? (
          <div className="card p-6 text-center text-stone-400">还没有悬赏任务，来发一个？</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {latestBounties.map((b) => (
              <BountyCard key={b.id} bounty={b as any} />
            ))}
          </div>
        )}
      </section>

      {/* 卖家排行 + CTA */}
      <section className="grid sm:grid-cols-2 gap-4">
        <div className="card p-4">
          <h2 className="text-lg font-bold mb-3">🏆 卖家排行榜</h2>
          <ul className="space-y-2">
            {topSellers.map((s, i) => {
              const st = statMap.get(s.id);
              return (
                <li key={s.id} className="flex items-center gap-3">
                  <span className={`w-6 text-center font-bold ${i < 3 ? 'text-rabbit-500' : 'text-stone-400'}`}>
                    {i + 1}
                  </span>
                  <span className="text-xl">{s.avatar}</span>
                  <span className="flex-1 font-medium text-stone-700">{s.nickname}</span>
                  <span className="text-xs text-stone-500">
                    信用 {s.sellerCredit} · {st?._count._all ?? 0} 工具
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="card p-4 flex flex-col justify-center gap-3 bg-gradient-to-br from-amber-50 to-rabbit-50">
          <h2 className="text-lg font-bold">有手艺？来赚零花钱</h2>
          <p className="text-sm text-stone-600">
            把你做的 Excel 表格、小工具、模板挂上来，几块钱也有人买。<br />
            平台抽成仅 15%，新卖家前 3 个工具免抽成。
          </p>
          <div className="flex gap-2">
            <Link href="/seller/new-tool" className="btn-primary">📤 我要卖工具</Link>
            <Link href="/bounties/new" className="btn-outline">📝 发布悬赏</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
