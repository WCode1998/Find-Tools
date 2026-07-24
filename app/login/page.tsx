'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, useSession } from '@/lib/store';
import { toast } from '@/components/Toaster';

type Tab = 'code' | 'password';

export default function LoginPage() {
  const router = useRouter();
  const setUser = useSession((s) => s.setUser);
  const [tab, setTab] = useState<Tab>('code');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  const sendCode = async () => {
    if (!/^1[3-9]\d{9}$/.test(phone)) return toast('手机号格式不正确', 'err');
    try {
      await api('/api/auth/send-code', { method: 'POST', json: { phone } });
      setSent(true);
      toast('验证码已发送，请查收短信');
    } catch (e: any) { toast(e.message, 'err'); }
  };

  const submit = async () => {
    if (!/^1[3-9]\d{9}$/.test(phone)) return toast('手机号格式不正确', 'err');
    setBusy(true);
    try {
      const payload = tab === 'code' ? { phone, code } : { phone, password };
      const res = await api<{ user: any }>('/api/auth/login', { method: 'POST', json: payload });
      setUser(res.user);
      toast('登录成功');
      router.push('/');
    } catch (e: any) {
      toast(e.message, 'err');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-sm mx-auto py-6">
      <div className="text-center mb-6">
        <div className="text-5xl">🐰</div>
        <h1 className="text-xl font-bold mt-2 text-rabbit-600">登录找兔子</h1>
        <p className="text-sm text-stone-500 mt-1">找工具·卖工具·接悬赏</p>
      </div>

      <div className="card p-5">
        <div className="flex border-b border-stone-200 mb-4">
          {(['code', 'password'] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 pb-2 text-sm font-medium border-b-2 -mb-px ${tab === t ? 'border-rabbit-500 text-rabbit-600' : 'border-transparent text-stone-400'}`}
            >
              {t === 'code' ? '验证码登录' : '密码登录'}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          <div>
            <label className="label">手机号</label>
            <input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="请输入手机号" maxLength={11} />
          </div>

          {tab === 'code' ? (
            <div>
              <label className="label">验证码</label>
              <div className="flex gap-2">
                <input className="input" value={code} onChange={(e) => setCode(e.target.value)} placeholder="验证码" maxLength={6} />
                <button onClick={sendCode} className="btn-outline shrink-0 whitespace-nowrap">发送</button>
              </div>
              <p className="text-xs text-stone-400 mt-1">验证码 5 分钟内有效</p>
            </div>
          ) : (
            <div>
              <label className="label">密码</label>
              <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="密码" />
            </div>
          )}

          <button onClick={submit} disabled={busy} className="btn-primary w-full py-2.5">{busy ? '登录中...' : '登录 / 注册'}</button>
        </div>
      </div>

      <p className="text-xs text-stone-400 text-center mt-4 leading-relaxed">
        未注册手机号将自动注册。登录即同意《用户协议》与《隐私政策》。
      </p>
    </div>
  );
}
