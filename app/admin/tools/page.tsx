import Link from 'next/link';
import { prisma } from '@/lib/db';
import { FORMAT_META, fenToYuan } from '@/lib/constants';
import { timeAgo } from '@/lib/utils';
import AdminToolActions from './AdminToolActions';

export const dynamic = 'force-dynamic';

const STATUS = [
  { key: 'PENDING', label: '待审核', cls: 'bg-amber-100 text-amber-700' },
  { key: 'APPROVED', label: '已上架', cls: 'bg-green-100 text-green-700' },
  { key: 'TAKEN_DOWN', label: '已下架', cls: 'bg-stone-200 text-stone-600' },
  { key: 'REJECTED', label: '已驳回', cls: 'bg-red-100 text-red-700' },
];

export default async function AdminToolsPage({ searchParams }: { searchParams: { status?: string; q?: string } }) {
  const status = searchParams.status || 'PENDING';
  const q = searchParams.q?.trim();
  const where: any = {};
  if (status !== 'all') where.status = status;
  if (q) where.OR = [{ name: { contains: q } }, { tagline: { contains: q } }];

  const tools = await prisma.tool.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: 100,
    include: { seller: { select: { nickname: true, avatar: true } } },
  });

  const buildHref = (s: string) => {
    const sp = new URLSearchParams();
    sp.set('status', s);
    if (q) sp.set('q', q);
    return `/admin/tools?${sp.toString()}`;
  };

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">🛠️ 工具审核</h1>

      <div className="flex flex-wrap gap-1.5">
        {STATUS.map((s) => (
          <Link key={s.key} href={buildHref(s.key)} className={`chip px-2.5 py-1 ${status === s.key ? 'bg-rabbit-500 text-white' : 'bg-stone-100 text-stone-600'}`}>
            {s.label}
          </Link>
        ))}
        <Link href={buildHref('all')} className={`chip px-2.5 py-1 ${status === 'all' ? 'bg-rabbit-500 text-white' : 'bg-stone-100 text-stone-600'}`}>全部</Link>
      </div>

      <form className="flex gap-2">
        <input name="q" defaultValue={q} placeholder="搜索工具名..." className="input max-w-xs" />
        <button className="btn-outline">搜索</button>
      </form>

      {tools.length === 0 ? (
        <div className="card p-8 text-center text-stone-400">没有匹配的工具 🎉</div>
      ) : (
        <div className="space-y-2">
          {tools.map((t) => {
            const st = STATUS.find((x) => x.key === t.status);
            const fmt = FORMAT_META[t.format as keyof typeof FORMAT_META];
            return (
              <div key={t.id} className="card p-3 flex items-center gap-3">
                <span className="text-2xl">{fmt.icon}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <Link href={`/tools/${t.id}`} className="font-medium truncate hover:text-rabbit-600">{t.name}</Link>
                    <span className={`chip ${st?.cls}`}>{st?.label}</span>
                  </div>
                  <div className="text-xs text-stone-500 mt-0.5 truncate">
                    {t.seller.avatar} {t.seller.nickname} · {t.priceType === 'FIXED' ? `¥${fenToYuan(t.price)}` : t.priceType} · {timeAgo(t.createdAt)}
                    {t.rejectReason && <span className="text-red-500"> · 驳回：{t.rejectReason}</span>}
                  </div>
                </div>
                <AdminToolActions id={t.id} status={t.status as any} />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
