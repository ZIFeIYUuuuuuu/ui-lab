"use client";
import { Coins, Wallet } from "@/components/moyag/icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

// 积分卡。2026-08-13 顶栏那颗积分块撤下后,余额只在个人中心这一处显示,所以这里要一眼看得见:
// 大号数字 + 套餐 + 充值,而不是挤在账户卡姓名下面的一颗小徽标。
// 拎成纯展示组件(数据与充值动作都由 ProfileView 传进来),这样余额怎么显示这件事能被单测直接钉住。
const PLAN_LABEL: Record<string, string> = { pro: "Pro 版", team: "Team 版", free: "免费版" };

export function CreditsCard({ credits, plan, onRecharge }: {
  credits?: number;
  plan?: string;
  /** 打开充值弹窗(档位在 ProfileView 里拉) */
  onRecharge: () => void;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-6 flex flex-wrap items-center gap-4">
      <div className="size-12 rounded-2xl bg-[#ffb34d]/15 flex items-center justify-center shrink-0">
        <Coins className="size-6 text-[#ffb34d]" />
      </div>
      <div className="flex-1 min-w-[12rem]">
        <div className="text-sm text-muted-foreground">积分余额</div>
        <div className="flex items-baseline gap-2 mt-0.5">
          {/* 没拉到就显占位:0 是一个具体的坏消息,别在还不知道余额时先说出来 */}
          <span className="text-4xl font-bold tabular-nums leading-none">
            {credits != null ? credits.toLocaleString() : "—"}
          </span>
          <span className="text-sm text-muted-foreground">积分</span>
          {/* 档名没拉到或是没见过的档就不显示——跟上面那行同一条规矩:不知道的事别替用户说。
              把未知一律兜成「免费版」,等于对着 Pro 用户报错档 */}
          {PLAN_LABEL[plan ?? ""] && <Badge variant="secondary" className="ml-1">{PLAN_LABEL[plan ?? ""]}</Badge>}
        </div>
      </div>
      <Button variant="flat" className="gap-1.5 shrink-0" onClick={onRecharge}>
        <Wallet className="size-4" /> 充值
      </Button>
    </div>
  );
}
