"use client";
import { useState } from "react";
import { Loader2 } from "@/components/moyag/icons";
import { Button } from "@/components/ui/button";
import { type IntentPick } from "@/lib/intent/route-intent";
import { submitButtonFace } from "@/lib/intent/entry-carousel";
import { cn } from "@/lib/utils";
import { SpecularFx } from "./specular-fx";

/**
 * 首页那颗提交按钮:文案跟着判出来的去处走,**点下去即确认**(零额外点击)。
 * 2026-08-31 Andrew 定版「合二为一」终版:→ 箭头与 ˅ 改选下拉整体删除,只留一颗干净的胶囊
 * (改选下拉曾是判错的兜底;删除后判错的出口=用户到了工作台再切,产品层接受)。
 *
 * 空态左右选择(2026-08-31 Andrew 定,替代自动轮播):‹ › 箭头手动切换三入口名(无限画布/剪辑中心/3D入口),
 * 此时点中间=聚焦输入框(onEmptyClick),不建项目不跳转;一打字立刻切回判定去处、点击提交。
 * 判断全在 submitButtonFace 纯函数(本仓 vitest 无 jsdom),这里只管定时 +1 的计数器和接线。
 * Specular WebGL 描边壳恒白字(2026-08-31 specbtn,替换旧深蓝液态玻璃壳);忙碌变暗打在整壳上,内钮 disabled:opacity-100 防局部压暗。
 */
export function IntentSubmitButton({ pick, busy, onSubmit, onEmptyClick, guideEmpty = false }: {
  pick: IntentPick;
  busy: boolean;
  onSubmit: () => void;
  onEmptyClick: () => void;
  guideEmpty?: boolean;
}) {
  const [tick, setTick] = useState(0);
  const face = submitButtonFace(pick, tick);
  const empty = face.kind === "carousel";
  const showCarousel = empty && !guideEmpty;

  return (
    <div className={cn("specular-button flex items-center text-white", busy && "opacity-60")}>
      <SpecularFx />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 z-[1] h-0.5 w-[min(72px,35%)] -translate-x-1/2 rounded-full bg-[linear-gradient(90deg,transparent,#ee827d_50%,transparent)] shadow-[0_0_8px_#c94e5866]"
      />
      {showCarousel && (
        <Button variant="ghost" size="lg" className="rounded-full px-3 disabled:opacity-100" onClick={() => setTick((t) => t - 1)} disabled={busy} aria-label="上一个入口">
          ‹
        </Button>
      )}
      <Button
        variant="ghost"
        size="lg"
        className="gap-1.5 rounded-full px-14 text-lg disabled:opacity-100"
        onClick={empty ? onEmptyClick : onSubmit}
        disabled={busy}
        aria-label={showCarousel ? "先说一句你想做的事(点击聚焦输入框)" : undefined}
      >
        {busy && <Loader2 className="size-4 animate-spin" />}
        {/* 空态定宽 + 裁剪:入口名逐秒滑入;定宽防三个名字宽度不一让胶囊每秒抖一下 */}
        <span className={cn("inline-flex justify-center", showCarousel && "w-[4em] overflow-hidden")}>
          <span
            key={face.kind === "carousel" ? face.index : face.dest}
            className={showCarousel ? "entry-carousel-label whitespace-nowrap" : undefined}
          >
            {empty && guideEmpty ? "开始输入" : face.label}
          </span>
        </span>
      </Button>
      {showCarousel && (
        <Button variant="ghost" size="lg" className="rounded-full px-3 disabled:opacity-100" onClick={() => setTick((t) => t + 1)} disabled={busy} aria-label="下一个入口">
          ›
        </Button>
      )}
    </div>
  );
}
