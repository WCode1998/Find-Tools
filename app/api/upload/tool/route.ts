import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import crypto from 'crypto';

// 上传在线网页工具（单个 .html 文件，平台存储并托管）
// 生产可改为对接 OSS；此处用本地文件系统，适合自托管服务器部署
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: '请先登录' }, { status: 401 });

  const form = await req.formData();
  const file = form.get('file');
  if (!(file instanceof File)) {
    return NextResponse.json({ error: '请选择文件' }, { status: 400 });
  }
  const name = file.name.toLowerCase();
  if (!name.endsWith('.html') && !name.endsWith('.htm')) {
    return NextResponse.json({ error: '在线网页工具仅支持上传 .html 文件' }, { status: 400 });
  }
  if (file.size > 5 * 1024 * 1024) {
    return NextResponse.json({ error: '文件过大（限 5MB）' }, { status: 400 });
  }

  const id = crypto.randomBytes(8).toString('hex');
  const dir = path.join(process.cwd(), 'uploads', 'tools', id);
  await mkdir(dir, { recursive: true });
  // 简单 XSS 说明：用户上传的 HTML 将在受限沙箱 iframe 中加载，
  // 仅限该工具作用域；平台仍需在审核环节做内容/脚本抽检（见管理后台工具审核）
  await writeFile(path.join(dir, 'index.html'), Buffer.from(await file.arrayBuffer()));

  return NextResponse.json({
    url: `/api/uploads/tools/${id}/index.html`,
    webUrl: `/api/uploads/tools/${id}/index.html`,
  });
}
