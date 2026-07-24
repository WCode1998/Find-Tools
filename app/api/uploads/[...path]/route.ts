import { NextResponse } from 'next/server';
import { readFile } from 'fs/promises';
import path from 'path';
import { existsSync } from 'fs';

// 托管用户上传的工具文件（仅 /uploads 目录，防止路径穿越）
const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
};

export async function GET(_req: Request, { params }: { params: { path: string[] } }) {
  const rel = params.path.join('/');
  // 限定在 uploads 目录内
  const base = path.join(process.cwd(), 'uploads');
  const full = path.join(base, rel);
  if (!full.startsWith(base)) return NextResponse.json({ error: '非法路径' }, { status: 400 });
  if (!existsSync(full)) return new NextResponse('Not Found', { status: 404 });

  const buf = await readFile(full);
  const ext = path.extname(full).toLowerCase();
  return new NextResponse(buf, {
    headers: {
      'Content-Type': TYPES[ext] || 'application/octet-stream',
      // 允许同源 iframe 加载
      'X-Frame-Options': 'SAMEORIGIN',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
