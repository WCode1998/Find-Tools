import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="card p-10 text-center">
      <div className="text-6xl mb-3">🐰</div>
      <h1 className="text-xl font-bold">页面找不到了</h1>
      <p className="text-stone-500 mt-1">它可能跑掉了，回首页看看吧</p>
      <Link href="/" className="btn-primary mt-4 inline-flex">返回首页</Link>
    </div>
  );
}
