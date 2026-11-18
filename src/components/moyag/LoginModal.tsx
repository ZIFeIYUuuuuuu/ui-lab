"use client";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { AuthForm } from "@/components/moyag/AuthPage";
import { useAuth } from "@/store/auth";

/**
 * 登录弹窗:匿名点「新建项目/新建画布」等创建动作时弹出(见 store/auth 的 requireLogin/openLoginPrompt)。
 * 登录成功由 setAuth 关闭并续跑挂起动作。全局挂在 app-shell,读 loginPromptOpen 控制显隐。
 */
export function LoginModal() {
  const open = useAuth((s) => s.loginPromptOpen);
  const reason = useAuth((s) => s.loginPromptReason);
  const closeLoginPrompt = useAuth((s) => s.closeLoginPrompt);

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) closeLoginPrompt(); }}>
      <DialogContent className="max-w-sm">
        {/* 标题交给 AuthForm 的品牌头部呈现;这里留一份 sr-only 满足 Radix 的无障碍要求、不重复渲染 */}
        <DialogHeader className="sr-only">
          <DialogTitle>登录或注册 MOYAG</DialogTitle>
          <DialogDescription>{reason || "登录后即可创建与管理你的项目"}</DialogDescription>
        </DialogHeader>
        <AuthForm reason={reason} />
      </DialogContent>
    </Dialog>
  );
}
