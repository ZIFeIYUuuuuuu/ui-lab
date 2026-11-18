"use client";

import { useEffect, useMemo, useState } from "react";
import { Image, Loader2, Megaphone, Palette, Plug, Share2, ShoppingBag, Sparkles, Video, X, type LucideIcon } from "@/components/moyag/icons";
import { cn } from "@/lib/utils";
import { useAuth } from "@/store/auth";
import { isSuperAdmin } from "@/lib/auth/roles";
import {
  categoriesWithVisibleCount,
  normalizeSkill,
  visibleSkillsForUi,
  type CanvasSkill,
  type RawCanvasSkill,
  type SkillCategory,
} from "./skill-utils";

/** 置灰卡片上的提示（与后端 skill-upgrade.ts 的 SKILL_UPGRADE_TEXT 同文）。 */
const UPGRADE_LABEL = "功能升级中，暂不可用";

interface SkillsPopupProps {
  onPick: (skill: CanvasSkill) => void;
  onClose: () => void;
}

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  video: Video,
  video_editing: Video,
  social_media: Share2,
  ecommerce: ShoppingBag,
  appliance: Plug,
  brand: Palette,
  marketing: Megaphone,
  studio: Image,
};

function iconForCategory(category: string): LucideIcon {
  return CATEGORY_ICONS[category] || Sparkles;
}

async function fetchSkills(): Promise<CanvasSkill[]> {
  const response = await fetch("/api/skills");
  const data = (await response.json().catch(() => ({}))) as { skills?: RawCanvasSkill[]; error?: string };
  if (!response.ok) throw new Error(data.error || "Skills failed to load");
  return Array.isArray(data.skills) ? data.skills.map(normalizeSkill) : [];
}

async function fetchCategories(): Promise<SkillCategory[]> {
  const response = await fetch("/api/skills/categories");
  const data = (await response.json().catch(() => ({}))) as { categories?: SkillCategory[]; error?: string };
  if (!response.ok) throw new Error(data.error || "Skill categories failed to load");
  return Array.isArray(data.categories) ? data.categories : [];
}

export default function SkillsPopup({ onPick, onClose }: SkillsPopupProps) {
  // 升级中技能只对**非 super_admin**置灰;super_admin 照常可用。
  const viewerRole = useAuth((s) => s.user?.role);
  const upgradeExempt = isSuperAdmin(viewerRole);
  const [skills, setSkills] = useState<CanvasSkill[]>([]);
  const [categories, setCategories] = useState<SkillCategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const [nextSkills, nextCategories] = await Promise.all([fetchSkills(), fetchCategories()]);
        if (!cancelled) {
          // 全局下架的技能(UI_HIDDEN_SKILL_IDS)在这里就滤掉:服务端 /api/skills 返的是全部 enabled 技能,
          // 下架只是**前端不展示**,技能本身照常给 Agent 用
          setSkills(visibleSkillsForUi(nextSkills));
          setCategories(nextCategories);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Skills failed to load");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const visibleSkills = useMemo(() => {
    if (selectedCategory === "all") return skills;
    return skills.filter((skill) => skill.category === selectedCategory);
  }, [selectedCategory, skills]);

  // 分类计数按**前端真正会渲染的列表**重算,并丢掉归零的分类。服务端 /api/skills/categories
  // 数的是全部 enabled 技能,而下架的那几个不进列表 —— 不重算就会出现「电器 6」却只列得出 5 条
  // 这种对不上的数字;整组下架后不丢空分类,则会剩一个点进去空空如也的「电器套图 0」。
  const categoriesWithCount = useMemo(() => categoriesWithVisibleCount(categories, skills), [categories, skills]);

  return (
    <div
      data-skills-popup
      // 技能目录是可操作菜单，必须与对话正文完全隔离；半透明玻璃会让旧消息
      // 穿透到菜单下方，造成“菜单内容没更新”的错觉，也降低文字对比度。
      className="flex max-h-[420px] flex-col overflow-hidden rounded-lg border border-border !bg-background !text-foreground shadow-xl"
    >
      <div className="flex h-11 items-center gap-2 border-b border-border px-3">
        <Sparkles className="size-4 text-[#E87D70]" />
        <div className="min-w-0 flex-1 text-sm font-semibold text-popover-foreground">Skills</div>
        <button
          type="button"
          onClick={onClose}
          title="关闭"
          aria-label="关闭"
          className="grid size-7 place-items-center rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <X className="size-4" />
        </button>
      </div>

      <div className="flex min-h-0 flex-1">
        <div className="w-32 shrink-0 overflow-y-auto border-r border-border p-2">
          <button
            data-skill-category="all"
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={cn(
              "mb-1 flex h-8 w-full items-center gap-2 rounded-lg px-2 text-left text-xs font-medium",
              selectedCategory === "all" ? "bg-[#C94E58] text-white" : "text-muted-foreground hover:bg-accent hover:text-foreground",
            )}
          >
            <Sparkles className="size-3.5" />
            全部
          </button>
          <div className="max-h-[330px] space-y-1 overflow-y-auto">
            {categoriesWithCount.map((category) => {
              const Icon = iconForCategory(category.id);
              return (
                <button
                  key={category.id}
                  data-skill-category={category.id}
                  type="button"
                  onClick={() => setSelectedCategory(category.id)}
                  className={cn(
                    "flex h-8 w-full items-center gap-2 rounded-lg px-2 text-left text-xs font-medium",
                    selectedCategory === category.id
                      ? "bg-[#C94E58] text-white"
                      : "text-muted-foreground hover:bg-accent hover:text-foreground",
                  )}
                >
                  <Icon className="size-3.5 shrink-0" />
                  <span className="min-w-0 flex-1 truncate">{category.name}</span>
                  <span className="text-[10px] opacity-70">{category.count}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="min-h-[260px] min-w-0 flex-1 overflow-y-auto p-2">
          {loading && (
            <div className="flex h-40 items-center justify-center text-xs text-muted-foreground">
              <Loader2 className="mr-2 size-3.5 animate-spin" />
              加载 Skills
            </div>
          )}

          {!loading && error && (
            <div className="rounded-lg border border-dashed border-border px-3 py-4 text-xs text-muted-foreground">
              Skills 暂时不可用
            </div>
          )}

          {!loading && !error && (
            <div className="space-y-1">
              {visibleSkills.map((skill) => {
                const Icon = iconForCategory(skill.category);
                // 升级中且当前用户非豁免 → 置灰、不可点。super_admin 一律 false。
                const locked = skill.upgrading === true && !upgradeExempt;
                return (
                  <button
                    key={skill.id}
                    data-skill-option={skill.id}
                    data-skill-locked={locked ? "true" : undefined}
                    type="button"
                    disabled={locked}
                    aria-disabled={locked}
                    title={locked ? UPGRADE_LABEL : undefined}
                    onClick={locked ? undefined : () => onPick(skill)}
                    className={cn(
                      "flex w-full gap-2 rounded-lg border border-transparent p-2 text-left",
                      locked
                        ? "cursor-not-allowed opacity-50"
                        : "hover:border-[#E87D70]/40 hover:bg-accent",
                    )}
                  >
                    <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-[#C94E58]/15 text-[#E87D70]">
                      <Icon className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="min-w-0 truncate text-xs font-semibold text-foreground">{skill.title}</span>
                        {locked ? (
                          <span className="shrink-0 rounded border border-amber-500/40 bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-medium text-amber-600 dark:text-amber-400">
                            {UPGRADE_LABEL}
                          </span>
                        ) : (
                          <span data-skill-mode={skill.mode} className="shrink-0 rounded border border-border px-1.5 py-0.5 text-[10px] text-muted-foreground">
                            {skill.category === "video_editing" ? "Editing" : skill.mode === "video-gen" ? "Video" : "Image"}
                          </span>
                        )}
                      </span>
                      <span className="line-clamp-2 text-[11px] leading-4 text-muted-foreground">{skill.description}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
