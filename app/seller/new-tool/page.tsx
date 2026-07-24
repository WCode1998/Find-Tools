'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { api, useSession } from '@/lib/store';
import { toast } from '@/components/Toaster';
import { FORMAT_LIST, FORMAT_META, FUNC_TAG_LIST, FUNC_TAG_META } from '@/lib/constants';

export default function NewToolPage() {
  const router = useRouter();
  const user = useSession((s) => s.user);

  const [name, setName] = useState('');
  const [tagline, setTagline] = useState('');
  const [description, setDescription] = useState('');
  const [format, setFormat] = useState<typeof FORMAT_LIST[number]>('WEB');
  const [funcTags, setFuncTags] = useState<string[]>([]);
  const [priceType, setPriceType] = useState<'FREE' | 'FIXED' | 'TIP'>('FREE');
  const [priceYuan, setPriceYuan] = useState(5);
  const [webUrl, setWebUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadedName, setUploadedName] = useState('');
  const [fileUrl, setFileUrl] = useState('');
  const [instructions, setInstructions] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [busy, setBusy] = useState(false);

  if (!user) {
    return (
      <div className="card p-8 text-center">
        <p className="text-stone-500">上架工具需要先登录</p>
        <Link href="/login" className="btn-primary mt-3">去登录</Link>
      </div>
    );
  }

  const toggleTag = (t: string) => {
    setFuncTags((cur) => (cur.includes(t) ? cur.filter((x) => x !== t) : cur.length < 3 ? [...cur, t] : (toast('最多 3 个标签'), cur)));
  };

  const uploadHtml = async (f: File | null) => {
    if (!f) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', f);
      const res = await fetch('/api/upload/tool', { method: 'POST', body: fd, credentials: 'same-origin' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || '上传失败');
      setWebUrl(data.webUrl);
      setUploadedName(f.name);
      toast('上传成功');
    } catch (e: any) {
      toast(e.message, 'err');
    } finally {
      setUploading(false);
    }
  };

  const submit = async () => {
    if (name.trim().length < 2) return toast('工具名称至少 2 字', 'err');
    if (tagline.trim().length < 5) return toast('一句话介绍至少 5 字', 'err');
    if (description.trim().length < 10) return toast('详细说明至少 10 字', 'err');
    if (funcTags.length === 0) return toast('请选择功能标签', 'err');
    if (format === 'WEB' && !webUrl) return toast('请上传 HTML 工具文件', 'err');
    if (format !== 'WEB' && format !== 'MINIAPP' && !fileUrl) return toast('请填写下载文件地址', 'err');
    setBusy(true);
    try {
      const cover = coverUrl || `https://placehold.co/800x450/f97316/ffffff?text=${encodeURIComponent(name)}`;
      const res = await api<{ id: string }>('/api/tools', {
        method: 'POST',
        json: {
          name, tagline, description, format, funcTags, priceType,
          priceYuan: priceType === 'FIXED' ? priceYuan : 0,
          webUrl: format === 'WEB' ? webUrl : undefined,
          fileUrl: format !== 'WEB' && format !== 'MINIAPP' ? fileUrl : undefined,
          instructions, coverUrls: [cover],
        },
      });
      toast('上架成功，已自动审核通过');
      router.push(`/tools/${res.id}`);
    } catch (e: any) {
      toast(e.message, 'err');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <h1 className="text-xl font-bold">📤 上架新工具</h1>

      <div className="card p-5 space-y-4">
        <div>
          <label className="label">工具名称（≤30字）</label>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={30} placeholder="例如：在线图片压缩" />
        </div>
        <div>
          <label className="label">一句话介绍（≤50字）</label>
          <input className="input" value={tagline} onChange={(e) => setTagline(e.target.value)} maxLength={50} placeholder="一句话说清用途与亮点" />
        </div>
        <div>
          <label className="label">详细说明</label>
          <textarea className="input h-28" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="介绍功能、使用场景、特色..." />
        </div>

        <div>
          <label className="label">工具格式</label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {FORMAT_LIST.map((f) => (
              <button
                key={f}
                onClick={() => setFormat(f)}
                className={`p-2.5 rounded-lg border text-left text-sm ${format === f ? 'border-rabbit-500 bg-rabbit-50' : 'border-stone-200'}`}
              >
                <div>{FORMAT_META[f].icon} {FORMAT_META[f].label}</div>
                <div className="text-xs text-stone-400">{FORMAT_META[f].online ? '即点即用' : '需下载'}</div>
              </button>
            ))}
          </div>
        </div>

        {format === 'WEB' && (
          <div>
            <label className="label">上传 HTML 工具文件</label>
            <input
              type="file"
              accept=".html,.htm"
              onChange={(e) => uploadHtml(e.target.files?.[0] || null)}
              className="input"
            />
            {uploading && <p className="text-xs text-stone-400 mt-1">上传中...</p>}
            {uploadedName && <p className="text-xs text-emerald-600 mt-1">已上传：{uploadedName}（平台托管，即点即用）</p>}
            <p className="text-xs text-stone-400 mt-1">上传单文件 HTML 工具，由平台托管，详情页以沙箱 iframe 加载。也可填外链：</p>
            <input className="input mt-1" value={webUrl.startsWith('/api/uploads/') ? '' : webUrl} onChange={(e) => setWebUrl(e.target.value)} placeholder="或填写你自己托管的工具 URL（https://...）" />
          </div>
        )}
        {format !== 'WEB' && format !== 'MINIAPP' && (
          <div>
            <label className="label">下载文件地址</label>
            <input className="input" value={fileUrl} onChange={(e) => setFileUrl(e.target.value)} placeholder="文件包 URL（ZIP/EXE/APK 等）" />
            <p className="text-xs text-stone-400 mt-1">生产环境对接对象存储直传；暂可填写直链</p>
          </div>
        )}
        {format === 'MINIAPP' && (
          <p className="text-sm bg-blue-50 text-blue-700 rounded p-3">小程序请在工具管理后台关联 AppID 与页面路径。</p>
        )}

        <div>
          <label className="label">功能标签（最多 3 个）</label>
          <div className="flex flex-wrap gap-1.5">
            {FUNC_TAG_LIST.map((t) => (
              <button
                key={t}
                onClick={() => toggleTag(t)}
                className={`chip px-2.5 py-1 ${funcTags.includes(t) ? 'bg-rabbit-500 text-white' : 'bg-stone-100 text-stone-600'}`}
              >
                {FUNC_TAG_META[t].icon} {FUNC_TAG_META[t].label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="label">定价</label>
          <div className="flex gap-2 mb-2">
            {([['FREE', '免费'], ['FIXED', '固定价格'], ['TIP', '随缘打赏']] as const).map(([k, l]) => (
              <button key={k} onClick={() => setPriceType(k)} className={`flex-1 py-2 rounded-lg text-sm border ${priceType === k ? 'border-rabbit-500 bg-rabbit-50 text-rabbit-700' : 'border-stone-200 text-stone-500'}`}>{l}</button>
            ))}
          </div>
          {priceType === 'FIXED' && (
            <div className="flex items-center gap-2">
              <span>¥</span>
              <input type="number" className="input w-28" value={priceYuan} min={1} max={99} onChange={(e) => setPriceYuan(Number(e.target.value))} />
              <span className="text-sm text-stone-400">/ 件（1-99 元，推荐 3/5/9/15）</span>
            </div>
          )}
          {priceType === 'FREE' && <p className="text-xs text-emerald-600">免费工具平均获得 50+ 次使用，利于引流</p>}
          {priceType === 'TIP' && <p className="text-xs text-amber-600">用户免费使用后自愿打赏，尝试门槛低</p>}
        </div>

        <div>
          <label className="label">封面图地址（可选）</label>
          <input className="input" value={coverUrl} onChange={(e) => setCoverUrl(e.target.value)} placeholder="留空将自动生成默认封面" />
        </div>

        <div>
          <label className="label">使用说明（可选）</label>
          <textarea className="input h-20" value={instructions} onChange={(e) => setInstructions(e.target.value)} placeholder="怎么用..." />
        </div>

        <button onClick={submit} disabled={busy} className="btn-primary w-full py-3">{busy ? '提交中...' : '提交上架（自动审核）'}</button>
      </div>
    </div>
  );
}
