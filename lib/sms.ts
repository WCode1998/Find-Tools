// 短信验证码发送。可配置真实服务商，生产部署请勿用 mock。
//
// 支持三种模式（由环境变量 SMS_PROVIDER 决定）：
// - mock：本地开发用，固定码 1234，仅写日志不真实发送
// - webhook：POST {phone, code} 到 SMS_WEBHOOK_URL，由你自己的短信网关（阿里云/腾讯云封装）发出
// - 你也可在此文件直接接入阿里云/腾讯云 SDK

const CODE_TTL_MS = 5 * 60 * 1000;
const codeStore = new Map<string, { code: string; expires: number }>();

export function generateCode(): string {
  return String(Math.floor(1000 + Math.random() * 9000));
}

export function saveCode(phone: string, code: string) {
  codeStore.set(phone, { code, expires: Date.now() + CODE_TTL_MS });
}

export function verifyCode(phone: string, code: string): boolean {
  const rec = codeStore.get(phone);
  if (!rec) return false;
  if (Date.now() > rec.expires) {
    codeStore.delete(phone);
    return false;
  }
  const ok = rec.code === code;
  if (ok) codeStore.delete(phone);
  return ok;
}

const PROVIDER = process.env.SMS_PROVIDER || 'mock';
const MOCK_CODE = process.env.SMS_MOCK_CODE || '1234';
const WEBHOOK_URL = process.env.SMS_WEBHOOK_URL;
const WEBHOOK_TOKEN = process.env.SMS_WEBHOOK_TOKEN;

export async function sendSmsCode(phone: string): Promise<void> {
  // 本地 mock：固定码，方便联调，绝不向真实手机发送
  if (PROVIDER === 'mock') {
    saveCode(phone, MOCK_CODE);
    console.log(`[sms mock] ${phone} -> ${MOCK_CODE}`);
    return;
  }

  const code = generateCode();
  saveCode(phone, code);

  // webhook 模式：转发给你自己的短信网关
  if (PROVIDER === 'webhook') {
    if (!WEBHOOK_URL) throw new Error('未配置 SMS_WEBHOOK_URL');
    const res = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(WEBHOOK_TOKEN ? { Authorization: `Bearer ${WEBHOOK_TOKEN}` } : {}) },
      body: JSON.stringify({ phone, code, sign: process.env.SMS_SIGN || '找兔子' }),
    });
    if (!res.ok) throw new Error('短信网关返回错误：' + res.status);
    return;
  }

  throw new Error('未配置短信服务商（SMS_PROVIDER）');
}
