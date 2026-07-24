import { clsx, type ClassValue } from 'clsx';
import type { Tool } from '@prisma/client';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

// 时间友好显示（下沉市场口语化）
export function timeAgo(date: Date | string) {
  const d = typeof date === 'string' ? new Date(date) : date;
  const diff = (Date.now() - d.getTime()) / 1000;
  if (diff < 60) return '刚刚';
  if (diff < 3600) return `${Math.floor(diff / 60)}分钟前`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}小时前`;
  if (diff < 2592000) return `${Math.floor(diff / 86400)}天前`;
  return d.toLocaleDateString('zh-CN');
}

// 倒计时（天/小时）
export function countdown(deadline: Date | string) {
  const d = typeof deadline === 'string' ? new Date(deadline) : deadline;
  const diff = d.getTime() - Date.now();
  if (diff <= 0) return '已截止';
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  if (days > 0) return `剩 ${days} 天 ${hours} 时`;
  const mins = Math.floor((diff % 3600000) / 60000);
  return `剩 ${hours} 时 ${mins} 分`;
}

// 安全解析 JSON 数组
export function parseJsonArray<T = string>(raw: string | null | undefined, fallback: T[] = []): T[] {
  if (!raw) return fallback;
  try {
    const v = JSON.parse(raw);
    return Array.isArray(v) ? (v as T[]) : fallback;
  } catch {
    return fallback;
  }
}

export function jsonStringifyArray(arr: unknown[]) {
  return JSON.stringify(arr ?? []);
}

// 评分
export function avgRating(tool: Pick<Tool, 'ratingSum' | 'ratingCount'>) {
  if (tool.ratingCount === 0) return 0;
  return tool.ratingSum / tool.ratingCount;
}

export function starStr(rating: number) {
  const full = Math.round(rating);
  return '★'.repeat(full) + '☆'.repeat(5 - full);
}
