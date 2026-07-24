import Link from 'next/link';

export const metadata = { title: '帮助与反馈 · 找兔子' };

export default function HelpPage() {
  return (
    <div className="max-w-2xl space-y-4">
      <h1 className="text-xl font-bold">❓ 帮助与反馈</h1>
      <div className="card p-5 space-y-4 text-sm text-stone-700 leading-relaxed">
        <div>
          <h2 className="font-semibold text-base mb-1">兔子是什么？</h2>
          <p>找兔子是一个实用小工具集市。几块钱解决你的小麻烦——图片压缩、文档转换、Excel 计算模板，即点即用。也能把你做的小工具挂上来赚零花钱。</p>
        </div>
        <div>
          <h2 className="font-semibold text-base mb-1">怎么买工具？</h2>
          <p>注册登录后，在工具市场找到需要的工具。在线网页工具可免费即用，固定价格工具支付后即可使用/下载。新用户首单减 2 元。</p>
        </div>
        <div>
          <h2 className="font-semibold text-base mb-1">怎么卖工具？</h2>
          <p>进入「卖家工作台」→「上架新工具」，按格式上传即可。平台抽成仅 15%，新卖家前 3 个工具免抽成。</p>
        </div>
        <div>
          <h2 className="font-semibold text-base mb-1">悬赏是什么？</h2>
          <p>找不到现成工具？发布悬赏描述需求并托管赏金，等卖家承接定制。验收通过后赏金自动结算给承接者。</p>
        </div>
        <div>
          <h2 className="font-semibold text-base mb-1">遇到纠纷？</h2>
          <p>验收不通过可申请平台仲裁，平台根据交付物与需求描述判定。投诉邮箱：help@zhaotuzi.example</p>
        </div>
        <div className="pt-3 border-t border-stone-100">
          <Link href="/market" className="btn-primary">去逛工具市场</Link>
        </div>
      </div>
    </div>
  );
}
