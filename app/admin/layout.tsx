import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import AdminNav from '@/components/AdminNav';
import Link from 'next/link';

export const metadata = { title: '管理后台 · 找兔子' };

export const dynamic = 'force-dynamic';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect('/login?next=/admin');
  if (user.role !== 'ADMIN') {
    return (
      <div className="container-app py-10">
        <div className="card p-8 text-center max-w-md mx-auto">
          <div className="text-5xl mb-3">🚫</div>
          <h1 className="text-lg font-bold">无管理员权限</h1>
          <p className="text-stone-500 mt-1 text-sm">当前账号：{user.nickname}</p>
          <p className="text-stone-400 text-xs mt-1">请联系系统管理员获取权限</p>
          <Link href="/" className="btn-primary mt-4 inline-flex">返回首页</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid sm:grid-cols-[160px_1fr] gap-5">
      <aside>
        <div className="hidden sm:block text-xs text-stone-400 mb-2 px-2">平台管理</div>
        <AdminNav />
      </aside>
      <div>{children}</div>
    </div>
  );
}
