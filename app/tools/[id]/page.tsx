import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import { FORMAT_META, PRICE_META, FUNC_TAG_META, fenToYuan } from '@/lib/constants';
import { avgRating, parseJsonArray, starStr, timeAgo } from '@/lib/utils';
import ToolActions from './ToolActions';
import ReviewForm from './ReviewForm';
import { getCurrentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function ToolDetailPage({ params }: { params: { id: string } }) {
  const tool = await prisma.tool.findUnique({
    where: { id: params.id },
    include: {
      seller: { select: { id: true, nickname: true, avatar: true, sellerCredit: true } },
      reviews: {
        include: { user: { select: { nickname: true, avatar: true } } },
        orderBy: { createdAt: 'desc' },
        take: 30,
      },
    },
  });
  if (!tool || tool.status === 'REJECTED') notFound();
  const user = await getCurrentUser();
  // 非上架态仅卖家本人或管理员可见
  if (tool.status !== 'APPROVED' && (!user || (user.id !== tool.sellerId && user.role !== 'ADMIN'))) {
    notFound();
  }
  const fmt = FORMAT_META[tool.format as keyof typeof FORMAT_META];
  const tags = parseJsonArray<string>(tool.funcTags);
  const covers = parseJsonArray<string>(tool.coverUrls);
  const price = PRICE_META[tool.priceType as keyof typeof PRICE_META];
  const rating = avgRating(tool);
  const related = await prisma.tool.findMany({
    where: { status: 'APPROVED', format: tool.format, id: { not: tool.id } },
    take: 4,
    include: { seller: { select: { nickname: true, avatar: true } } },
  });
  const purchased = user
    ? (await prisma.order.findFirst({
        where: { buyerId: user.id, toolId: tool.id, status: 'PAID' },
      })) != null
    : false;

  return (
    <div className="space-y-6">
      {/* 面包屑 */}
      <nav className="text-sm text-stone-500">
        <Link href="/market" className="hover:text-rabbit-600">工具市场</Link>
        <span className="mx-1">/</span>
        <span>{fmt.label}</span>
      </nav>

      {tool.status !== 'APPROVED' && (
        <div className={`rounded-lg p-3 text-sm ${tool.status === 'PENDING' ? 'bg-amber-50 text-amber-700' : 'bg-stone-100 text-stone-600'}`}>
          {tool.status === 'PENDING' ? '⏳ 该工具正在平台审核中，暂不可用。审核通过后将自动上架。' : '🚫 该工具已被下架。'}
          {tool.rejectReason && <div className="mt-1">驳回原因：{tool.rejectReason}</div>}
        </div>
      )}

      <div className="grid lg:grid-cols-[1fr_320px] gap-6">
        <div className="space-y-5">
          {/* 头图 */}
          <div className="card overflow-hidden">
            <div className="aspect-[16/9] bg-stone-100 flex items-center justify-center">
              {covers[0] ? (
                <img src={covers[0]} alt={tool.name} className="w-full h-full object-cover" />
              ) : (
                <span className="text-6xl">{fmt.icon}</span>
              )}
            </div>
          </div>

          {/* 即用区 */}
          {tool.format === 'WEB' && tool.webUrl ? (
            <div className="card overflow-hidden">
              <div className="px-4 py-2.5 flex items-center justify-between border-b border-stone-100 bg-stone-50">
                <span className="text-sm text-stone-600">🚀 即点即用，无需下载</span>
                <a href={tool.webUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-rabbit-600">
                  新窗口打开 ↗
                </a>
              </div>
              <iframe
                src={tool.webUrl}
                title={tool.name}
                className="w-full"
                style={{ height: '70vh', minHeight: 480, border: 'none' }}
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                loading="lazy"
              />
            </div>
          ) : (
            <div className="card p-6 text-center">
              <div className="text-5xl mb-2">{fmt.icon}</div>
              <h3 className="font-semibold">{fmt.label}</h3>
              <p className="text-sm text-stone-500 mt-1">{fmt.desc}</p>
              {tool.fileUrl && (
                <a href={tool.fileUrl} className="btn-primary mt-4 inline-flex">⬇️ 下载文件{tool.fileSize ? `（${(tool.fileSize / 1024 / 1024).toFixed(1)} MB）` : ''}</a>
              )}
              {tool.format === 'MINIAPP' && (
                <div className="mt-3 text-sm text-stone-500">
                  小程序 AppID：<code className="bg-stone-100 px-1.5 py-0.5 rounded">{tool.miniAppId}</code>
                  <br />在微信中搜索或扫码使用
                </div>
              )}
              <p className="mt-3 text-xs text-stone-400">✅ 已通过安全扫描</p>
            </div>
          )}

          {/* 详情 */}
          <div className="card p-5">
            <h2 className="font-bold text-lg mb-2">工具介绍</h2>
            <p className="text-stone-700 whitespace-pre-wrap leading-relaxed">{tool.description}</p>
            {tool.instructions && (
              <div className="mt-4 pt-4 border-t border-stone-100">
                <h3 className="font-semibold mb-1">使用说明</h3>
                <p className="text-sm text-stone-600 whitespace-pre-wrap">{tool.instructions}</p>
              </div>
            )}
          </div>

          {/* 评价 */}
          <div className="card p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-bold text-lg">用户评价 ({tool.ratingCount})</h2>
              {rating > 0 && <span className="text-amber-500">{starStr(rating)} {rating.toFixed(1)}</span>}
            </div>
            {user && <ReviewForm toolId={tool.id} canReview={purchased || tool.priceType !== 'FIXED'} />}
            {tool.reviews.length === 0 ? (
              <p className="text-sm text-stone-400 py-4 text-center">还没有评价，快来抢沙发</p>
            ) : (
              <ul className="space-y-3 mt-3">
                {tool.reviews.map((r) => (
                  <li key={r.id} className="flex gap-3 pb-3 border-b border-stone-50 last:border-0">
                    <span className="text-xl">{r.user.avatar}</span>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">{r.user.nickname}</span>
                        <span className="text-xs text-amber-500">{starStr(r.rating)}</span>
                        <span className="text-xs text-stone-400">{timeAgo(r.createdAt)}</span>
                      </div>
                      {r.comment && <p className="text-sm text-stone-600 mt-1">{r.comment}</p>}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* 右侧购买卡片 */}
        <div className="space-y-4">
          <div className="card p-5 sticky top-20">
            <span className="chip bg-stone-100 text-stone-600">{fmt.icon} {fmt.label}</span>
            <h1 className="text-xl font-bold mt-2">{tool.name}</h1>
            <p className="text-sm text-stone-500 mt-1">{tool.tagline}</p>

            <div className="flex items-end gap-2 mt-3">
              {tool.priceType === 'FIXED' ? (
                <span className="text-3xl font-bold text-rabbit-600">¥{fenToYuan(tool.price)}</span>
              ) : (
                <span className={`chip ${price.cls} text-base`}>{price.label}</span>
              )}
            </div>

            <div className="flex items-center gap-3 mt-2 text-sm text-stone-500">
              <span className="text-amber-500">{rating > 0 ? starStr(rating) : '☆☆☆☆☆'}</span>
              <span>·</span>
              <span>{tool.useCount} 次使用</span>
              <span>·</span>
              <span>{tool.saleCount} 人购买</span>
            </div>

            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-3">
                {tags.map((t) => (
                  <span key={t} className="chip bg-stone-100 text-stone-600">
                    {FUNC_TAG_META[t]?.icon} {FUNC_TAG_META[t]?.label ?? t}
                  </span>
                ))}
              </div>
            )}

            <ToolActions
              tool={tool}
              purchased={purchased}
              loggedIn={!!user}
              isSeller={user?.id === tool.sellerId}
            />
          </div>

          {/* 卖家卡片 */}
          <div className="card p-4 flex items-center gap-3">
            <span className="text-3xl">{tool.seller.avatar}</span>
            <div className="flex-1">
              <div className="font-medium">{tool.seller.nickname}</div>
              <div className="text-xs text-stone-500">卖家信用 {tool.seller.sellerCredit}</div>
            </div>
          </div>
        </div>
      </div>

      {/* 相关工具 */}
      {related.length > 0 && (
        <section>
          <h2 className="text-lg font-bold mb-3">相关工具</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {related.map((t) => (
              <Link key={t.id} href={`/tools/${t.id}`} className="card overflow-hidden hover:shadow-md transition">
                <div className="p-3">
                  <h3 className="font-medium truncate">{t.name}</h3>
                  <p className="text-xs text-stone-500 line-clamp-1">{t.tagline}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
