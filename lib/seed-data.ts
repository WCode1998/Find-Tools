// 种子数据生成：覆盖 PRD 各格式/功能/价格档位，含悬赏与卖家
import { prisma } from './db';
import { hashPassword } from './auth';

const AVATARS = [
  '🐰', '🐹', '🦔', '🐼', '🐨', '🦝', '🐻', '🦦', '🐲', '🦊',
];

function pickAvatar(i: number) {
  return AVATARS[i % AVATARS.length];
}

type ToolSeed = {
  name: string;
  tagline: string;
  description: string;
  format: 'WEB' | 'EXE' | 'APK' | 'MINIAPP' | 'TEMPLATE' | 'SCRIPT';
  funcTags: string[];
  priceType: 'FREE' | 'FIXED' | 'TIP';
  priceYuan: number;
  webUrl?: string;
  instructions?: string;
};

// 平台官方工具：均为本地真实可用、纯前端、自包含的网页工具，托管于 /tools/，即点即用。
const TOOLS: ToolSeed[] = [
  { name: '在线图片压缩', tagline: '本地浏览器压缩，图片不上传服务器，保护隐私', description: '拖入图片即可压缩，支持调质量与最大宽度，压缩后下载。所有处理在本地完成，不上传任何图片。', format: 'WEB', funcTags: ['image'], priceType: 'FREE', priceYuan: 0, webUrl: '/tools/image-compress.html', instructions: '选择图片 → 调质量/宽度 → 下载。' },
  { name: '时间戳转换', tagline: '时间戳与北京时间互转，支持秒与毫秒', description: '输入时间戳自动转北京时间，或选时间反查时间戳。开发与运维常用。', format: 'WEB', funcTags: ['time', 'calc'], priceType: 'FREE', priceYuan: 0, webUrl: '/tools/timestamp.html' },
  { name: '字数统计', tagline: '中英文字数、字符数、行数一键统计', description: '粘贴文本即时统计字符数、中文字数、英文单词数、行数，适合写稿投稿、办公。', format: 'WEB', funcTags: ['text'], priceType: 'FREE', priceYuan: 0, webUrl: '/tools/wordcount.html' },
  { name: '单位换算', tagline: '长度重量面积一键换算，含市制英制', description: '涵盖公制、市制、英制常用单位，换算精准，适合生活与办公。', format: 'WEB', funcTags: ['calc'], priceType: 'FREE', priceYuan: 0, webUrl: '/tools/unit-convert.html' },
  { name: '日期差计算', tagline: '两个日期相差几天几月，算工期纪念日', description: '输入起止日期，得出相差天数、月数、年数，适合算工期、孕期、纪念日。', format: 'WEB', funcTags: ['time', 'calc'], priceType: 'FREE', priceYuan: 0, webUrl: '/tools/date-diff.html' },
  { name: 'JSON 格式化', tagline: '压缩/展开/校验 JSON，本地处理不上传', description: '粘贴 JSON 即可美化、压缩、转义，并校验合法性。开发常用，数据不外泄。', format: 'WEB', funcTags: ['office'], priceType: 'FREE', priceYuan: 0, webUrl: '/tools/json.html' },
  { name: '在线计算器', tagline: '科学计算器，支持括号与百分比', description: '支持加减乘除、括号、百分比，键盘可用，比手机自带更全。', format: 'WEB', funcTags: ['calc'], priceType: 'FREE', priceYuan: 0, webUrl: '/tools/calculator.html' },
  { name: '正则测试', tagline: '输入正则与文本，实时高亮匹配', description: '输入正则与测试文本，实时高亮所有匹配并统计数量，开发调试利器。', format: 'WEB', funcTags: ['office'], priceType: 'TIP', priceYuan: 0, webUrl: '/tools/regex.html' },
  { name: '密码生成器', tagline: '强随机密码，避免重复使用', description: '自定义长度与字符集（大小写/数字/符号），使用加密随机数生成，安全可靠。', format: 'WEB', funcTags: ['office'], priceType: 'FREE', priceYuan: 0, webUrl: '/tools/password.html' },
  { name: '文本去重', tagline: '多行文本去除重复行，保留顺序', description: '支持去首尾空格、忽略大小写，保留首次出现顺序，适合名单整理。', format: 'WEB', funcTags: ['text', 'office'], priceType: 'FREE', priceYuan: 0, webUrl: '/tools/text-dedupe.html' },
  { name: '图片转 Base64', tagline: '图片转成代码可直接引用', description: '上传图片即时转为 Base64，可用于前端内嵌小图标，避免额外请求。本地处理。', format: 'WEB', funcTags: ['image'], priceType: 'TIP', priceYuan: 0, webUrl: '/tools/img2base64.html' },
  { name: '图片加水印', tagline: '防盗图防搬运，平铺水印本地生成', description: '上传图片加水印文字，支持字号、透明度，平铺防搬运，本地处理不上传。', format: 'WEB', funcTags: ['image', 'marketing'], priceType: 'FIXED', priceYuan: 3, webUrl: '/tools/watermark.html' },
  { name: '大小写转换', tagline: '英文大小写、首字母大写、驼峰下划线', description: '一键转换全大写、全小写、首字母大写、驼峰、下划线，办公写代码常用。', format: 'WEB', funcTags: ['text'], priceType: 'FREE', priceYuan: 0, webUrl: '/tools/case.html' },
  { name: 'Base64 编解码', tagline: '文本与 Base64 互转', description: '文本与 Base64 互转，支持中文，编码解码双向，开发常用。', format: 'WEB', funcTags: ['office'], priceType: 'FREE', priceYuan: 0, webUrl: '/tools/base64.html' },
  { name: '颜色取色器', tagline: '浏览器内置取色，输出 HEX/RGB/HSL', description: '用浏览器吸管取色或色板选色，输出 HEX、RGB、HSL 三种色值，前端设计必备。', format: 'WEB', funcTags: ['image'], priceType: 'TIP', priceYuan: 0, webUrl: '/tools/color-picker.html' },
];

const BOUNTIES = [
  { title: '求一个自动算快递费的Excel', description: '输入重量和目的地，自动套用顺丰/中通/圆通费率算出价格，要能改费率。', category: 'calc', rewardYuan: 10, days: 7 },
  { title: '帮我做一个课程表小程序', description: '大学生用，周视图、上课提醒、能导入课表Excel。', category: 'other', rewardYuan: 50, days: 10 },
  { title: '批量给图片加水印的脚本', description: '1000张图加水印，支持位置和透明度，Python优先。', category: 'script', rewardYuan: 15, days: 5 },
  { title: '求一套烧烤店报价单模板', description: '小烧烤店，要含套餐、单点、酒水，Word格式。', category: 'document', rewardYuan: 8, days: 6 },
  { title: '做一张朋友圈招聘海报', description: '招店员，要醒目接地气，扫码加微信。', category: 'image', rewardYuan: 12, days: 4 },
  { title: 'PDF批量重命名工具', description: '按内容第一行改名，办公用，要EXE免安装。', category: 'script', rewardYuan: 20, days: 8 },
  { title: '家庭记账小程序', description: '夫妻共用一个账本，分类统计，微信内用。', category: 'other', rewardYuan: 30, days: 12 },
  { title: '求个房贷提前还款计算器', description: '部分提前还款，对比缩年限vs缩月供。', category: 'calc', rewardYuan: 5, days: 3 },
];

export async function runSeed() {
  console.log('🌱 开始播种...');

  // 清空（demo 用，生产勿用）
  const tablenames = await prisma.$queryRaw<
    { name: string; sqlite_sequence: any }[]
  >`SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_prisma_%';`;
  for (const { name } of tablenames as any) {
    await prisma.$executeRawUnsafe(`DELETE FROM "${name}";`);
    await prisma.$executeRawUnsafe(
      `DELETE FROM sqlite_sequence WHERE name = '${name}';`,
    ).catch(() => {});
  }

  // —— 用户 ——
  const sellers = [
    { phone: '13800000001', nickname: '兔老大', role: 'ADMIN' },
    { phone: '13800000002', nickname: 'Excel老李', role: 'SELLER' },
    { phone: '13800000003', nickname: '设计小薇', role: 'SELLER' },
    { phone: '13800000004', nickname: '脚本阿强', role: 'SELLER' },
    { phone: '13800000005', nickname: '工具大叔', role: 'SELLER' },
    { phone: '13800000006', nickname: '勤快小张', role: 'SELLER' },
  ];
  const buyer = { phone: '13800000099', nickname: '县城打工人', role: 'USER' };

  const allUsers = [sellers[0], ...sellers.slice(1), buyer];
  const userMap = new Map<string, string>();
  for (let i = 0; i < allUsers.length; i++) {
    const u = allUsers[i];
    const created = await prisma.user.create({
      data: {
        phone: u.phone,
        nickname: u.nickname,
        avatar: pickAvatar(i),
        role: u.role as any,
        passwordHash: await hashPassword('123456'),
        sellerCredit: 80 + (i % 3) * 5,
        buyerCredit: 75,
        balance: i === 0 ? 50000 : 8000 + i * 1000,
      },
    });
    userMap.set(u.phone, created.id);
  }
  const sellerIds = sellers.map((s) => userMap.get(s.phone)!);
  const buyerId = userMap.get(buyer.phone)!;

  // —— 工具（官方工具，由平台管理员账号发布）——
  for (let i = 0; i < TOOLS.length; i++) {
    const t = TOOLS[i];
    const sellerId = sellerIds[0]; // 官方账号发布
    const priceFen = Math.round(t.priceYuan * 100);
    const useCount = t.priceType === 'FREE' ? 50 + Math.floor(Math.random() * 500)
      : t.priceType === 'TIP' ? 20 + Math.floor(Math.random() * 120)
      : 5 + Math.floor(Math.random() * 60);
    const ratingCount = 3 + Math.floor(Math.random() * 20);
    const ratingSum = ratingCount * (4 + (i % 2));
    await prisma.tool.create({
      data: {
        name: t.name,
        tagline: t.tagline,
        description: t.description,
        sellerId,
        format: t.format as any,
        funcTags: JSON.stringify(t.funcTags),
        coverUrls: JSON.stringify([]), // 使用格式图标，不依赖外部图床
        priceType: t.priceType as any,
        price: priceFen,
        webUrl: t.webUrl ?? null,
        fileUrl: null,
        fileSize: null,
        miniAppId: null,
        miniPath: null,
        instructions: t.instructions ?? null,
        status: i >= TOOLS.length - 3 ? 'PENDING' : 'APPROVED',
        useCount,
        saleCount: t.priceType === 'FIXED' ? Math.floor(useCount / 3) : 0,
        ratingSum,
        ratingCount,
        publishedAt: i >= TOOLS.length - 3 ? null : new Date(Date.now() - i * 3600_000 * 6),
      },
    });
  }

  // —— 悬赏 ——
  for (let i = 0; i < BOUNTIES.length; i++) {
    const b = BOUNTIES[i];
    const posterId = i % 2 === 0 ? buyerId : sellerIds[(i % (sellers.length - 1)) + 1];
    // i=4 设为 DISPUTE（待仲裁），用于管理后台仲裁演示
    const status = i < 3 ? 'OPEN' : i === 3 ? 'ASSIGNED' : i === 4 ? 'DISPUTE' : 'COMPLETED';
    const takerId = status === 'OPEN' ? null : sellerIds[2 + (i % 3)];
    const bounty = await prisma.bounty.create({
      data: {
        title: b.title,
        description: b.description,
        category: b.category,
        reward: Math.round(b.rewardYuan * 100),
        deadline: new Date(Date.now() + b.days * 86400_000),
        posterId,
        takerId,
        status: status as any,
        escrowed: status !== 'OPEN',
        deliverableUrl: ['DELIVERED', 'DISPUTE', 'COMPLETED'].includes(status) ? 'https://example.com/deliver.zip' : null,
        completedAt: status === 'COMPLETED' ? new Date(Date.now() - 86400_000) : null,
        createdAt: new Date(Date.now() - i * 86400_000),
      },
    });
    // 随机投标
    if (status === 'OPEN' || status === 'ASSIGNED') {
      const bidCount = 1 + (i % 3);
      for (let j = 0; j < bidCount; j++) {
        await prisma.bid.create({
          data: {
            bountyId: bounty.id,
            bidderId: sellerIds[1 + ((i + j) % (sellers.length - 1))],
            proposal: ['我能做，3天交付', '做过类似的，靠谱', '价格可谈，需要细节'][j % 3],
          },
        }).catch(() => {});
      }
    }
  }

  // —— 订单（买家已购若干工具，用于个人中心）——
  const fixedTools = await prisma.tool.findMany({ where: { priceType: 'FIXED' }, take: 6 });
  for (let i = 0; i < fixedTools.length; i++) {
    const tool = fixedTools[i];
    const fee = Math.round(tool.price * 0.15);
    await prisma.order.create({
      data: {
        buyerId,
        sellerId: tool.sellerId,
        toolId: tool.id,
        amount: tool.price,
        platformFee: fee,
        sellerIncome: tool.price - fee,
        status: 'PAID',
        paidAt: new Date(Date.now() - i * 86400_000),
      },
    });
  }

  // —— 评价 ——
  const reviewable = await prisma.tool.findMany({ take: 12 });
  for (let i = 0; i < reviewable.length; i++) {
    await prisma.review.create({
      data: {
        toolId: reviewable[i].id,
        userId: buyerId,
        rating: 4 + (i % 2),
        comment: ['好用，省事', '几分钟搞定', '比下载软件省心', '客服也快'][i % 4],
      },
    }).catch(() => {});
  }

  // —— 提现申请（待审批）——
  await prisma.withdrawal.create({
    data: { userId: sellerIds[1], amount: 5000, method: 'WECHAT', status: 'PENDING' },
  });
  await prisma.withdrawal.create({
    data: { userId: sellerIds[2], amount: 12000, method: 'BANK', status: 'PENDING' },
  });

  // —— 消息 ——
  await prisma.message.create({
    data: { userId: buyerId, title: '欢迎来到找兔子', content: '完成首单减2元，签到还能领免单券～', read: false },
  });

  console.log(`✅ 播种完成：${allUsers.length} 用户 / ${TOOLS.length} 工具 / ${BOUNTIES.length} 悬赏`);
}
