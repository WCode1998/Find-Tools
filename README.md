# 找兔子 🐰

> 面向国内下沉市场的轻量级实用工具 C2C 交易与悬赏平台。几块钱解决你的小麻烦，或者赚点零花钱。

按 [PRD](PRD/PRD.md) V1.1 实现，全栈 Next.js 单仓，本地可跑、可一键部署。

## 技术栈

| 层 | 选型 | 说明 |
|---|---|---|
| 前端 | Next.js 14 (App Router) + TypeScript + Tailwind | H5/PC 自适应，SSR 利于分享落地页 SEO |
| 后端 | Next.js Route Handlers | 与前端同仓，RESTful |
| 数据库 | Prisma + SQLite（本地）/ PostgreSQL（生产） | 换连接串即切生产 |
| 鉴权 | Cookie Session + 手机验证码 | 验证码 mock 模式固定 `1234` |
| 支付 | 余额模拟微信支付 | 预留拆分真实微信 JSAPI 支付的接入点 |
| 部署 | Vercel / 自托管 Node | 见下文 |

## 核心功能（对齐 PRD）

- **工具市场**：按格式（在线网页/EXE/APK/小程序/模板/脚本）×功能标签×价格档筛选、搜索、排序
- **工具详情**：在线网页工具 iframe 即点即用；下载类显示下载与安全扫描结果；小程序展示 AppID
- **卖家发布**：四步上架流程，平台抽成 15%、新卖家前 3 个免抽成
- **悬赏系统**：发布托管赏金 → 投标 → 选定 → 交付 → 验收结算 / 仲裁
- **用户系统**：手机号验证码登录、信用分、个人中心（已购/我的悬赏/提现）
- **北极星指标**：工具有效使用次数（每次使用计入）

## 快速开始

```bash
# 1. 安装依赖（含 prisma generate）
npm install

# 2. 初始化数据库并播种演示数据
npm run db:push        # 建表
npm run db:seed        # 灌入 60+ 工具、悬赏、卖家、订单

# 3. 启动开发服务
npm run dev
# 访问 http://localhost:3000
```

### 演示账号

| 角色 | 手机号 | 密码 | 验证码 |
|---|---|---|---|
| 买家 | 13800000099 | 123456 | 1234 |
| 卖家/管理员 | 13800000001 | 123456 | 1234 |
| 其他卖家 | 13800000002 ~ 006 | 123456 | 1234 |

> 验证码登录时输入任意手机号 + 验证码 `1234` 即可自动注册登录；也可用密码登录。

## 生产部署

```bash
# 切换到 PostgreSQL：编辑 .env
DATABASE_URL="postgresql://user:pass@host:5432/findtools"
AUTH_SECRET="随机长串"

npm run build && npm start
```

Vercel：导入仓库后设置环境变量即可。生产应替换：
- 真实短信服务商（修改 `lib/auth.ts` 的 `sendCode`）
- 微信支付 JSAPI（拆分 `app/api/orders/route.ts` 为预下单 + 支付回调）
- 文件/OSS 上传（`app/seller/new-tool` 中的文件地址改为直传 OSS）
- ClamAV 病毒扫描（在工具审核流程接入）

## 目录结构

```
app/
  api/            # 后端路由（auth/tools/orders/bounties/seller/account/withdraw）
  account/        # 个人中心
  bounties/       # 悬赏广场+详情+发布
  help/           # 帮助
  login/          # 登录
  market/         # 工具市场
  seller/         # 卖家工作台 + 上架
  tools/[id]/     # 工具详情（iframe 即用）
  page.tsx        # 首页（Hero/分类/热门/最新悬赏/排行榜）
components/       # Header / BottomTab / ToolCard / BountyCard / Toaster ...
lib/              # db / auth / constants / utils / store / seed-data
prisma/           # schema.prisma + seed.ts
```

## 与真实资质的差距（合规说明）

PRD 非功能需求要求的 ICP 备案、增值电信业务许可证、个税代扣、内容安全审核，均需在上线前办理/接入，代码层已预留接入点。本仓库为可运行的功能 MVP。

## License

MIT
