"use client";
/**
 * 会员定价页(独立视图,入口挂个人中心「会员套餐与定价」)。
 * 个人版 / 企业版分段与月付 / 年付切换，月均价由年费折算。
 * 价格与档位来自老板给定方案(个人四档 / 企业三档);品牌色用 MOYAG 暖红 #C94E58 / #E87D70,
 * 而非示例站的绿色。CTA 暂为占位(订阅结算通道未接):点按提示联系开通,不做假结算。
 */
import { useState } from "react";
import { toast } from "sonner";
import { useMoyag } from "@/store/moyag";
import { ArrowLeft, Check, Sparkles } from "@/components/moyag/icons";

const BRAND = "#C94E58";

type Cycle = "monthly" | "annual";

interface Tier {
  key: string;
  name: string;
  tag: string;
  popular?: boolean;
  custom?: boolean;
  monthly?: number;
  annual?: number;
  note: string;
  credits: string;
  feats: string[];
  cta: string;
}

const PERSONAL: Tier[] = [
  {
    key: "free", name: "免费版", tag: "体验",
    monthly: 0, note: "适合首次探索和轻量使用",
    credits: "试用额度",
    feats: ["试用期 ≈10 图 / 天", "高级模型体验 3 次", "每日登录赠积分", "首次探索与轻量任务"],
    cta: "免费使用",
  },
  {
    key: "pro", name: "专业版", tag: "热门", popular: true,
    monthly: 19.9, annual: 199, note: "每周工作与日常执行",
    credits: "会员积分 800 / 月",
    feats: ["≈80 图 / 13 视频", "高级模型 30 次 / 3h", "每日登录积分 30", "为稳定的每周产出而设,无需顾虑额外消耗"],
    cta: "升级专业版",
  },
  {
    key: "elite", name: "精英版", tag: "进阶",
    monthly: 99, annual: 999, note: "复杂任务和高频使用",
    credits: "会员积分 4,000 / 月",
    feats: ["≈400 图 / 66 视频", "高级模型 100 次 / 3h", "每日登录积分 50", "面向高频持续使用,积分更多、更灵活"],
    cta: "升级精英版",
  },
  {
    key: "ultimate", name: "尊享版", tag: "旗舰",
    monthly: 199, annual: 1999, note: "超大项目与更高配置",
    credits: "会员积分 8,000 / 月",
    feats: ["≈800 图 / 133 视频", "高级模型 300 次 / 3h", "每日登录积分 100", "个人套餐顶配,包含全部能力"],
    cta: "升级尊享版",
  },
];

const ENTERPRISE: Tier[] = [
  {
    key: "ent-starter", name: "入门版", tag: "基础",
    monthly: 40, annual: 400, note: "适合小型团队入门使用",
    credits: "团队积分 1,600 / 月",
    feats: ["≈160 图 / 26 视频", "席位 3", "高级模型 60 次 / 3h", "所有席位共享团队积分", "与所有成员共享企业资产 · 增值税发票", "团队用量分析"],
    cta: "立即开通",
  },
  {
    key: "ent-pro", name: "进阶版", tag: "热门", popular: true,
    monthly: 120, annual: 1200, note: "适合日常 AI 协作使用",
    credits: "团队积分 4,800 / 月",
    feats: ["≈480 图 / 80 视频", "席位 5", "高级模型 150 次 / 3h", "所有席位共享团队积分", "共享企业资产 · 增值税发票", "团队用量分析 · 成员角色管理"],
    cta: "立即开通",
  },
  {
    key: "ent-custom", name: "按需定制", tag: "专享", custom: true,
    note: "适合企业级 Agent 团队部署",
    credits: "团队积分定制",
    feats: ["席位无限制", "高级模型无限制使用", "专属部署 / 私有网络环境", "统一登录 / 可追溯活动日志", "自定义插件与技能", "7×24 小时优先支持 · 专属折扣"],
    cta: "联系我们",
  },
];

function priceView(tier: Tier, cycle: Cycle): { big: string; unit: string; sub: string } {
  if (tier.custom) return { big: "联系我们", unit: "", sub: "适合企业级 Agent 团队部署" };
  if (!tier.monthly) return { big: "$0", unit: "美元 / 月", sub: "免费额度" };
  if (cycle === "annual" && tier.annual != null)
    return { big: `$${(tier.annual / 12).toFixed(2)}`, unit: "美元 / 月（年付折算）", sub: `年付总额 ${tier.annual} 美元` };
  return { big: `$${tier.monthly}`, unit: "美元 / 月", sub: "按月付费" };
}

function Seg<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: { v: T; label: string; hint?: string }[] }) {
  return (
    <div className="inline-flex items-center rounded-full bg-muted p-1">
      {options.map((o) => (
        <button
          key={o.v}
          type="button"
          onClick={() => onChange(o.v)}
          className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
            value === o.v ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          {o.label}
          {o.hint && <span className="ml-1.5 text-xs font-semibold" style={{ color: BRAND }}>{o.hint}</span>}
        </button>
      ))}
    </div>
  );
}

function TierCard({ tier, cycle }: { tier: Tier; cycle: Cycle }) {
  const p = priceView(tier, cycle);
  const onCta = () =>
    toast.info(tier.custom ? "企业定制请联系我们,将有专人对接" : "订阅开通通道即将开放,如需升级请联系我们");
  return (
    <div
      className={`relative flex flex-col rounded-2xl border bg-card p-5 transition-colors ${
        tier.popular ? "border-2" : "border-border"
      }`}
      style={tier.popular ? { borderColor: BRAND, boxShadow: `0 0 0 1px ${BRAND}22, 0 24px 60px -32px ${BRAND}66` } : undefined}
    >
      <div className="mb-3 flex items-center gap-2">
        <span className="text-lg font-bold">{tier.name}</span>
        <span
          className="rounded-full px-2 py-0.5 text-[11px] font-semibold"
          style={tier.popular ? { background: BRAND, color: "#fff" } : { background: `${BRAND}1f`, color: BRAND }}
        >
          {tier.tag}
        </span>
      </div>

      <div className="flex items-end gap-1.5">
        <span className="text-4xl font-black tracking-tight">{p.big}</span>
        {p.unit && <span className="pb-1 text-sm text-muted-foreground">{p.unit}</span>}
      </div>
      <div className="mt-1 text-xs text-muted-foreground">{p.sub}</div>
      <div className="mt-1 text-sm text-muted-foreground">{tier.note}</div>

      <button
        type="button"
        onClick={onCta}
        className={`mt-5 h-10 w-full rounded-xl text-sm font-semibold transition-colors ${
          tier.popular ? "text-white" : "border border-border text-foreground hover:bg-accent/40"
        }`}
        style={tier.popular ? { background: BRAND } : undefined}
        onMouseEnter={tier.popular ? (e) => (e.currentTarget.style.background = "#E87D70") : undefined}
        onMouseLeave={tier.popular ? (e) => (e.currentTarget.style.background = BRAND) : undefined}
      >
        {tier.cta}
      </button>

      <div className="mt-5 mb-2 text-sm font-semibold" style={{ color: BRAND }}>{tier.credits}</div>
      <ul className="space-y-2 text-sm text-muted-foreground">
        {tier.feats.map((f, i) => (
          <li key={i} className="flex items-start gap-2">
            <Check className="mt-0.5 size-4 shrink-0" style={{ color: BRAND }} />
            <span>{f}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function PricingView() {
  const go = useMoyag((s) => s.go);
  const [plan, setPlan] = useState<"personal" | "enterprise">("personal");
  const [cycle, setCycle] = useState<Cycle>("annual");
  const tiers = plan === "personal" ? PERSONAL : ENTERPRISE;

  return (
    <div className="flex-1 overflow-y-auto moyag-scroll animate-fade-in">
      <div className="mx-auto max-w-6xl px-4 md:px-8 py-8">
        <button
          onClick={() => go("profile")}
          className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> 返回个人中心
        </button>

        <div className="mb-6 flex flex-col items-center gap-4 text-center">
          <div className="inline-flex items-center gap-2">
            <Sparkles className="size-5" style={{ color: BRAND }} />
            <h1 className="text-2xl font-black tracking-tight">选择适合你工作方式的套餐</h1>
          </div>
          <p className="text-sm text-muted-foreground" role="note">
            套餐方案展示，在线订阅暂未开放。价格与权益以开通时确认的方案为准。
          </p>
          <Seg
            value={plan}
            onChange={setPlan}
            options={[{ v: "personal", label: "个人版" }, { v: "enterprise", label: "企业版" }]}
          />
          <Seg
            value={cycle}
            onChange={setCycle}
            options={[{ v: "monthly", label: "月付方案" }, { v: "annual", label: "年付方案", hint: "年付优惠" }]}
          />
        </div>

        <div className={`grid gap-4 ${plan === "personal" ? "sm:grid-cols-2 xl:grid-cols-4" : "sm:grid-cols-2 lg:grid-cols-3"}`}>
          {tiers.map((t) => (
            <TierCard key={t.key} tier={t} cycle={cycle} />
          ))}
        </div>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          年付月均价按年费 ÷ 12 折算并四舍五入至两位小数，以卡片所列年付总额为准。积分可用于图片、视频与 3D 生成；高级模型按「次 / 3 小时」计。
        </p>
      </div>
    </div>
  );
}
