import Link from 'next/link';
import type { Tool, User } from '@prisma/client';
import { FORMAT_META, PRICE_META, fenToYuan, type ToolFormat, type PriceType } from '@/lib/constants';
import { avgRating, parseJsonArray, starStr } from '@/lib/utils';

type Props = { tool: Tool & { seller: Pick<User, 'nickname' | 'avatar'> } };

export default function ToolCard({ tool }: Props) {
  const fmt = FORMAT_META[tool.format as ToolFormat];
  const tags = parseJsonArray<string>(tool.funcTags);
  const covers = parseJsonArray<string>(tool.coverUrls);
  const cover = covers[0];
  const price = PRICE_META[tool.priceType as PriceType];
  const rating = avgRating(tool);

  return (
    <Link
      href={`/tools/${tool.id}`}
      className="card overflow-hidden hover:shadow-md transition group"
    >
      <div className="relative aspect-[16/9] bg-stone-100 overflow-hidden">
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={cover} alt={tool.name} className="w-full h-full object-cover group-hover:scale-105 transition" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-4xl">{fmt.icon}</div>
        )}
        <span className="absolute top-2 left-2 chip bg-white/90 text-stone-700">
          {fmt.icon} {fmt.label}
        </span>
        {tool.priceType === 'FIXED' ? (
          <span className="absolute top-2 right-2 chip bg-rabbit-500 text-white font-bold">¥{fenToYuan(tool.price)}</span>
        ) : (
          <span className={`absolute top-2 right-2 chip ${price.cls}`}>{price.label}</span>
        )}
      </div>
      <div className="p-3">
        <h3 className="font-semibold text-stone-800 truncate">{tool.name}</h3>
        <p className="text-xs text-stone-500 mt-0.5 line-clamp-1">{tool.tagline}</p>
        <div className="flex items-center gap-2 mt-2 text-xs text-stone-500">
          <span className="text-amber-500">{rating > 0 ? starStr(rating) : '☆☆☆☆☆'}</span>
          <span>·</span>
          <span>{tool.useCount} 次使用</span>
        </div>
        <div className="flex items-center justify-between mt-2 pt-2 border-t border-stone-100">
          <span className="text-xs text-stone-500">
            {tool.seller.avatar} {tool.seller.nickname}
          </span>
          <div className="flex gap-1">
            {tags.slice(0, 2).map((t) => (
              <span key={t} className="chip bg-stone-100 text-stone-600">{t}</span>
            ))}
          </div>
        </div>
      </div>
    </Link>
  );
}
