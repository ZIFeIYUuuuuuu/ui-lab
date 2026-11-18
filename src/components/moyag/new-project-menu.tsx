"use client";
import { useState, type ReactElement } from "react";
import { PenTool, Clapperboard, Box } from "@/components/moyag/icons";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useMoyag, type ViewKey } from "@/store/moyag";
import { createBlankProject } from "@/components/moyag/blank-project";

// 新建项目的三个独立工作台。项目按 workspace 分开存储，互不继承当前素材。
export type NewProjectDest = Extract<ViewKey, "canvas" | "video-studio" | "model3d">;

/** 「建空项目并进入所选工具」共享钩:登录门在 createBlankProject 内(匿名弹登录,登录后重跑并跳转)。 */
export function useCreateInto() {
  const go = useMoyag((s) => s.go);
  const [creating, setCreating] = useState(false);
  const createInto = async (dest: NewProjectDest) => {
    if (creating) return;
    setCreating(true);
    try {
      await createBlankProject(dest, (id) => go(dest, id));
    } finally {
      // 必须 finally:createBlankProject 的登录门在它自己的 try 之外(localStorage 被禁会抛)。
      // creating 卡 true 不只废掉按钮——顶栏钉住逻辑挂在它上面,卡住=悬浮顶栏永久盖住页面顶部。
      setCreating(false);
    }
  };
  return { creating, createInto };
}

/** 新建项目下拉(顶栏与项目库共用同一份菜单,只有触发按钮不同):
 *  无限画布 / 剪辑中心 / 3D入口——选中即建项目并进入对应工具。 */
export function NewProjectMenu({ trigger, onPick, onOpenChange }: {
  /** 单个元素(Radix Slot 约束):ReactNode 里的 string/fragment/数组在运行时都会抛 */
  trigger: ReactElement;
  onPick: (dest: NewProjectDest) => void;
  /** 顶栏用:展开态上报 app-shell 钉住悬浮顶栏,菜单不被「离顶收起」孤儿化 */
  onOpenChange?: (open: boolean) => void;
}) {
  return (
    <DropdownMenu onOpenChange={onOpenChange}>
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
      {/* z-[60]:悬浮顶栏包装层是 z-[55],菜单默认 z-50 会让顶部一条点击带被透明层吃掉(点了=误关) */}
      <DropdownMenuContent align="end" className="w-48 z-[60]">
        <DropdownMenuItem onClick={() => onPick("canvas")} className="gap-2 py-2">
          <PenTool className="size-4 text-primary shrink-0" />
          <div className="flex flex-col min-w-0">
            <span className="text-sm font-medium">无限画布</span>
            <span className="text-[11px] text-muted-foreground">对话出图 · 自由编排</span>
          </div>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onPick("video-studio")} className="gap-2 py-2">
          <Clapperboard className="size-4 text-primary shrink-0" />
          <div className="flex flex-col min-w-0">
            <span className="text-sm font-medium">剪辑中心</span>
            <span className="text-[11px] text-muted-foreground">自动成片与自由时间线剪辑</span>
          </div>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onPick("model3d")} className="gap-2 py-2">
          <Box className="size-4 text-primary shrink-0" />
          <div className="flex flex-col min-w-0">
            <span className="text-sm font-medium">3D入口</span>
            <span className="text-[11px] text-muted-foreground">图生 3D · 手板打样导出</span>
          </div>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
