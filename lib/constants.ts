// 平台常量与映射，前后端共享
// （SQLite 不支持 Prisma enum，故字段为 String，此处用联合类型约束）

export type ToolFormat = 'WEB' | 'EXE' | 'APK' | 'MINIAPP' | 'TEMPLATE' | 'SCRIPT';
export type PriceType = 'FREE' | 'FIXED' | 'TIP';

export const PLATFORM_NAME = '找兔子';
export const PLATFORM_SLOGAN = '找工具·卖工具·接悬赏';
export const PLATFORM_SUB = '几块钱解决你的小麻烦，或者赚点零花钱';

// 平台抽成（0-1）。新卖家前 3 个工具免抽成（见结算逻辑）
export const PLATFORM_FEE_RATE = Number(process.env.PLATFORM_FEE_RATE ?? '0.15');
export const NEW_SELLER_FREE_COUNT = 3;

// 金额单位转换（数据库以「分」存整数，避免浮点误差）
export const yuanToFen = (yuan: number) => Math.round(yuan * 100);
export const fenToYuan = (fen: number) => (fen / 100).toFixed(2);

export const FORMAT_META: Record<
  ToolFormat,
  { label: string; icon: string; online: boolean; desc: string }
> = {
  WEB: { label: '在线网页工具', icon: '🌐', online: true, desc: '即点即用，无需下载' },
  EXE: { label: 'EXE软件', icon: '💻', online: false, desc: 'Windows 程序，需下载运行' },
  APK: { label: 'APK应用', icon: '📱', online: false, desc: '安卓应用，下载后安装' },
  MINIAPP: { label: '微信小程序', icon: '📲', online: true, desc: '微信内使用，免安装' },
  TEMPLATE: { label: '文档模板', icon: '📊', online: false, desc: 'Excel/Word 模板，下载打开' },
  SCRIPT: { label: '脚本插件', icon: '🔧', online: false, desc: '需一定技术能力运行' },
};

export const FORMAT_LIST = Object.keys(FORMAT_META) as ToolFormat[];

export const FUNC_TAG_META: Record<string, { label: string; icon: string }> = {
  image: { label: '图片处理', icon: '🖼️' },
  document: { label: '文档转换', icon: '📄' },
  calc: { label: '计算工具', icon: '🧮' },
  text: { label: '文字工具', icon: '🔤' },
  time: { label: '时间工具', icon: '⏰' },
  life: { label: '生活工具', icon: '过日子' },
  marketing: { label: '营销工具', icon: '📣' },
  office: { label: '办公效率', icon: '💼' },
};

export const FUNC_TAG_LIST = Object.keys(FUNC_TAG_META);

export const PRICE_META: Record<PriceType, { label: string; cls: string }> = {
  FREE: { label: '免费', cls: 'bg-emerald-100 text-emerald-700' },
  FIXED: { label: '', cls: 'bg-rabbit-100 text-rabbit-700' },
  TIP: { label: '随缘打赏', cls: 'bg-amber-100 text-amber-700' },
};

export const PRICE_RANGES = [
  { key: 'free', label: '免费', min: 0, max: 0 },
  { key: 'low', label: '1-5元', min: 1, max: 500 },
  { key: 'mid', label: '5-20元', min: 501, max: 2000 },
  { key: 'high', label: '20元以上', min: 2001, max: Infinity },
];

export const BOUNTY_CATEGORIES = [
  { key: 'calc', label: '计算表格' },
  { key: 'document', label: '文档处理' },
  { key: 'image', label: '图片设计' },
  { key: 'script', label: '脚本自动化' },
  { key: 'other', label: '其他需求' },
];

export const BOUNTY_STATUS_META = {
  OPEN: { label: '悬赏中', cls: 'bg-green-100 text-green-700' },
  ASSIGNED: { label: '已承接', cls: 'bg-blue-100 text-blue-700' },
  DELIVERED: { label: '待验收', cls: 'bg-amber-100 text-amber-700' },
  COMPLETED: { label: '已解决', cls: 'bg-gray-200 text-gray-700' },
  DISPUTE: { label: '仲裁中', cls: 'bg-red-100 text-red-700' },
  CLOSED: { label: '已关闭', cls: 'bg-gray-200 text-gray-600' },
} as const;
