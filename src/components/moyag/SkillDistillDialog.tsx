"use client";
import { useEffect, useState } from "react";
import { Wand2, RefreshCw, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { authHeaders } from "@/store/auth";

interface ChatLike {
  role: string;
  content: string;
}

interface Draft {
  name: string;
  description: string;
  prompt: string;
}

const EMPTY_DRAFT: Draft = { name: "", description: "", prompt: "" };

/**
 * 「基于此对话创建技能」弹窗:打开时先调 extract 提炼出预览草稿,可编辑后保存。
 * 只依赖后端 /api/user-skills 两个端点,不碰画布状态,插到任意有对话的视图都能用。
 */
export function SkillDistillDialog({
  open,
  onOpenChange,
  messages,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  messages: ChatLike[];
  onSaved?: (skill: unknown) => void;
}) {
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [share, setShare] = useState(false);
  // loading 是派生态,不是独立 state:有对话但草稿还没到 = 正在提炼(转圈)。
  const loading = open && messages.length > 0 && !draft;

  async function save() {
    if (!draft || !draft.name.trim() || !draft.prompt.trim()) {
      toast.error("技能名和指令不能为空");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/user-skills", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({ ...draft, visibility: share ? "tenant" : "private" }),
      });
      if (!res.ok) throw new Error("保存失败");
      const saved = await res.json().catch(() => null);
      toast.success("技能已保存到「我的技能」");
      onSaved?.(saved);
      onOpenChange(false);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "保存失败");
    } finally {
      setSaving(false);
    }
  }

  // 关闭时清空草稿与分享选项:用渲染期派生(React 官方「读上一次 render 信息」写法),
  // 而不是 effect 里同步 setState——既避免级联渲染,也避免下次打开闪一帧旧草稿。
  const [prevOpen, setPrevOpen] = useState(open);
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (!open) {
      setDraft(null);
      setShare(false);
    }
  }

  // 弹窗一打开就自动提炼一版草稿(网络副作用)。
  // ⚠️ 必须监听受控的 open,不能挂在 Radix 的 onOpenChange 上:父组件用 skillOpen 程序化
  // 控制开合,而 onOpenChange 只在 Radix 自己的 Trigger/ESC/点外部时才回调,程序化打开根本
  // 不触发——那正是原 BUG:提炼永不执行、草稿永远为空、「保存技能」一直禁用,存不了。
  // setState 只在 await 之后(微任务里),不在 effect 同步段,故不触发 set-state-in-effect;
  // cancelled 兜住「提炼中途关闭/重开」的竞态,过期结果不再落到 UI。
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    if (messages.length === 0) {
      queueMicrotask(() => {
        if (!cancelled) setDraft(EMPTY_DRAFT);
      });
      return () => { cancelled = true; };
    }
    (async () => {
      try {
        const res = await fetch("/api/user-skills/extract", {
          method: "POST",
          headers: { "Content-Type": "application/json", ...authHeaders() },
          body: JSON.stringify({ messages }),
        });
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body.error || "提炼失败");
        }
        const data = (await res.json()) as Draft;
        if (!cancelled) setDraft(data);
      } catch (e) {
        if (cancelled) return;
        toast.error(e instanceof Error ? e.message : "提炼失败");
        onOpenChange(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Wand2 className="size-4" /> {messages.length > 0 ? "基于此对话创建技能" : "创建技能"}
          </DialogTitle>
          <DialogDescription>
            {messages.length > 0
              ? "把这次对话里成功的做法提炼成一个可复用技能,下次一键复现。"
              : "直接填写技能名称、说明和复用指令,保存后即可在剪辑中心的 / 菜单中选择。"}
          </DialogDescription>
        </DialogHeader>

        {loading && (
          <div className="flex items-center justify-center gap-2 py-8 text-sm text-muted-foreground">
            <RefreshCw className="size-4 animate-spin" /> 正在提炼…
          </div>
        )}

        {draft && (
          <div className="space-y-3">
            <div>
              <label className="text-xs font-semibold text-muted-foreground">技能名</label>
              <Input
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                maxLength={255}
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground">一句话说明</label>
              <Input
                value={draft.description}
                onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                maxLength={512}
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground">复用指令</label>
              <Textarea
                value={draft.prompt}
                onChange={(e) => setDraft({ ...draft, prompt: e.target.value })}
                className="min-h-28 max-h-56 resize-none text-sm"
              />
            </div>
            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <input type="checkbox" checked={share} onChange={(e) => setShare(e.target.checked)} />
              分享给同公司同事(否则仅自己可见)
            </label>
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>
            取消
          </Button>
          <Button onClick={save} disabled={!draft || saving}>
            {saving ? <RefreshCw className="size-4 animate-spin mr-1" /> : <Check className="size-4 mr-1" />}
            保存技能
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
