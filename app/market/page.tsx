import Link from 'next/link';
import { prisma } from '@/lib/db';
import {
  FORMAT_LIST,
  FORMAT_META,
  FUNC_TAG_META,
  FUNC_TAG_LIST,
  PRICE_RANGES,
} from '@/lib/constants';
import ToolCard from '@/components/ToolCard';
import MarketClient from './MarketClient';

export const dynamic = 'force-dynamic';

type SP = {
  q?: string;
  format?: string;
  tag?: string;
  price?: string;
  sort?: string;
};

export default async function MarketPage({ searchParams }: { searchParams: SP }) {
  const { q, format, tag, price, sort = 'new' } = searchParams;

  const where: any = { status: 'APPROVED' };
  if (q) {
    where.OR = [
      { name: { contains: q } },
      { tagline: { contains: q } },
      { description: { contains: q } },
    ];
  }
  if (format && FORMAT_LIST.includes(format as any)) where.format = format;
  if (tag) where.funcTags = { contains: `"${tag}"` };
  if (price) {
    const r = PRICE_RANGES.find((x) => x.key === price);
    if (r) {
      if (r.key === 'free') {
        where.OR = [{ priceType: 'FREE' }, { priceType: 'TIP' }];
      } else {
        where.priceType = 'FIXED';
        where.price = { gte: r.min };
        if (r.max !== Infinity) where.price.lte = r.max;
      }
    }
  }

  const orderBy =
    sort === 'hot' ? [{ useCount: 'desc' as const }, { saleCount: 'desc' as const }]
    : sort === 'sales' ? { saleCount: 'desc' as const }
    : { publishedAt: 'desc' as const };

  const tools = await prisma.tool.findMany({
    where,
    orderBy,
    take: 48,
    include: { seller: { select: { nickname: true, avatar: true } } },
  });

  const buildHref = (patch: Partial<SP>) => {
    const sp = new URLSearchParams();
    const merged = { q, format, tag, price, sort, ...patch };
    for (const [k, v] of Object.entries(merged)) if (v) sp.set(k, String(v));
    return `/market?${sp.toString()}`;
  };

  return (
    <div>
      {/* 移动端搜索 */}
      <div className="sm:hidden mb-3">
        <MarketClient />
      </div>

      <div className="grid sm:grid-cols-[220px_1fr] gap-5">
      {/* 侧栏筛选 */}
      <aside className="hidden sm:block space-y-5 sticky top-20 self-start">
        <FilterBlock title="工具格式" items={FORMAT_LIST.map((f) => ({ key: f, label: `${FORMAT_META[f].icon} ${FORMAT_META[f].label}` }))} activeKey={format} buildHref={buildHref} allHref="/market" />
        <FilterBlock title="功能标签" items={FUNC_TAG_LIST.map((t) => ({ key: t, label: `${FUNC_TAG_META[t].icon} ${FUNC_TAG_META[t].label}` }))} activeKey={tag} field="tag" buildHref={buildHref} allHref="/market" />
        <FilterBlock title="价格" items={PRICE_RANGES.map((r) => ({ key: r.key, label: r.label }))} activeKey={price} field="price" buildHref={buildHref} allHref="/market" />
      </aside>

      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="text-sm text-stone-500">
            {q ? `搜索 “${q}” ` : ''}
            {tools.length > 0 ? `共 ${tools.length} 个工具` : ''}
          </div>
          <div className="flex gap-1 text-sm">
            {[['new', '最新'], ['hot', '最热'], ['sales', '销量最高']].map(([k, l]) => (
              <Link
                key={k}
                href={buildHref({ sort: k })}
                className={`px-2.5 py-1 rounded ${sort === k ? 'bg-rabbit-50 text-rabbit-700' : 'text-stone-500 hover:bg-stone-100'}`}
              >
                {l}
              </Link>
            ))}
          </div>
        </div>

        {tools.length === 0 ? (
          <div className="card p-10 text-center text-stone-400">没有找到匹配的工具，换个条件试试～</div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
            {tools.map((t) => <ToolCard key={t.id} tool={t as any} />)}
          </div>
        )}
      </div>

      </div>
    </div>
  );
}

function FilterBlock({
  title, items, activeKey, field = 'format', buildHref, allHref,
}: {
  title: string;
  items: { key: string; label: string }[];
  activeKey?: string;
  field?: string;
  buildHref: (patch: Partial<SP>) => string;
  allHref: string;
}) {
  return (
    <div>
      <h3 className="text-xs font-semibold text-stone-400 uppercase tracking-wider mb-2">{title}</h3>
      <ul className="space-y-0.5">
        <li>
          <Link href={allHref} className={`block text-sm px-2 py-1 rounded ${!activeKey ? 'bg-rabbit-50 text-rabbit-700' : 'text-stone-600 hover:bg-stone-100'}`}>
            全部
          </Link>
        </li>
        {items.map((it) => (
          <li key={it.key}>
            <Link
              href={buildHref({ [field]: it.key } as any)}
              className={`block text-sm px-2 py-1 rounded ${activeKey === it.key ? 'bg-rabbit-50 text-rabbit-700' : 'text-stone-600 hover:bg-stone-100'}`}
            >
              {it.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
