"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Image, LibraryBig, Loader2, Megaphone, Palette, Plug, Share2, ShoppingBag, Sparkles, Video, type LucideIcon } from "@/components/moyag/icons";
import { normalizeSkill, visibleSkillsForUi, type CanvasSkill, type RawCanvasSkill } from "./skill-utils";
// 从纯模块拿,不从浮层组件拿:别为了一个字符串把整个 GuidedFirstImage import 进来
import {
  GUIDED_START_EVENT,
  GUIDED_STORAGE_KEY,
  guidedInviteAvailable,
} from "@/lib/canvas/guided-first-image";
import { readSeen } from "@/lib/tour/tour-storage";

interface SkillsEmptyStateProps {
  onPick: (skill: CanvasSkill) => void;
  onShowAll: () => void;
  /** 本项目实际生效的品牌名(服务端解析);null=没有,不渲染该行 */
  appliedBrandName?: string | null;
  /** 当前画布上的图片数;0/缺省不渲染该行 */
  canvasImageCount?: number;
}

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  video: Video,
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

// ===== 空态轮换(2026-09-01) =====
// 推荐位从「静态 6 张」改成「全量技能环形滚轮轮换」:所有前端可见技能环形滚动,
// 三个重点技能(亚马逊套图 / UGC / AI造型师)按固定节奏加插,出现频次约为普通技能的 4 倍。
// 轮换区靠上下弹性垫片压在空态**垂直居中约一半**的位置,不顶到面板头部/输入区;
// 面板矮时垫片自动让位,内容不会被硬切成 0 高(硬切 1/4 的方案在 320px 面板下会把滚轮挤没)。
const BOOST_IDS = ["amazon-listing", "ugc-lifestyle", "ai-stylist"];
// 与旧推荐位口径一致:这俩只是不主推,技能库(SkillsPopup)照常可选
const SUGGESTION_HIDDEN = new Set(["instagram-post", "appliance-main"]);
/** 卡位高度 = 卡片 62 + 上下 3px 呼吸(参照 item-wrapper padding:6px 的范式) */
const ITEM_H = 68;
/** 自动轮换速度 px/ms */
const SPEED = 0.022;
/** 环形总长下限:短于此则复制拼接补足,否则回收传送点会落进可视区、卡片当众瞬移 */
const MIN_LOOP_PX = 1000;

function buildRotation(all: CanvasSkill[]): CanvasSkill[] {
  // 升级中的技能不进轮换:旧推荐位它们本来就进不了 FEATURED 名单,轮进来点了也只会置灰体验
  const pool = visibleSkillsForUi(all).filter((s) => !SUGGESTION_HIDDEN.has(s.id) && !s.upgrading);
  const boost = BOOST_IDS.map((id) => pool.find((s) => s.id === id)).filter((s): s is CanvasSkill => Boolean(s));
  let seq: CanvasSkill[] = [];
  let b = 0;
  pool.forEach((skill, i) => {
    seq.push(skill);
    // 每 2 张普通卡后加插 1 张重点卡(轮流);重点技能自身在 pool 里还各占 1 席。
    // 加插对象与刚推入的这张同 id 时换下一个,避免同一张卡背靠背出现
    if (boost.length && i % 2 === 1) {
      let cand = boost[b % boost.length];
      if (cand.id === skill.id) cand = boost[(b + 1) % boost.length];
      if (cand.id !== skill.id) {
        seq.push(cand);
        b++;
      }
    }
  });
  while (seq.length && seq.length * ITEM_H < MIN_LOOP_PX) seq = seq.concat(seq);
  return seq;
}

/** 环形滚轮:绝对定位卡片 + rAF 直改 transform(不走 React 重渲染)。
 * 悬停/按下暂停,滚轮与拖动可手动拨;prefers-reduced-motion 时不自动转。
 * 键盘/读屏路径是旁边的「全部」按钮:轮换卡全部 tabIndex=-1 + aria-hidden,
 * 一是免得 Tab 一遍要按几十次,二是焦点滚动会把裁剪容器顶歪(配合 overflow-clip 双保险)。 */
function SkillWheel({ seq, onPick }: { seq: CanvasSkill[]; onPick: (skill: CanvasSkill) => void }) {
  const listRef = useRef<HTMLDivElement>(null);
  const offset = useRef(0);
  const paused = useRef(false);
  const dragY = useRef<number | null>(null);
  /** 本次按下累计拖动量:超阈值则吞掉随后的 click(拖动不该触发选技能) */
  const moved = useRef(0);
  const total = seq.length * ITEM_H;

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let last = performance.now();
    let painted = NaN;
    const tick = (now: number) => {
      // 后台标签页 rAF 挂起,恢复时 dt 会是几分钟,截断免得画面瞬跳
      const dt = Math.min(now - last, 100);
      last = now;
      if (!paused.current && !reduced) offset.current += dt * SPEED;
      if (offset.current !== painted) {
        painted = offset.current;
        const kids = el.children as HTMLCollectionOf<HTMLElement>;
        for (let i = 0; i < kids.length; i++) {
          // 环形回收:滚出顶部 1 个卡位就回到队尾
          const y = ((((i * ITEM_H - offset.current) % total) + total) % total) - ITEM_H;
          kids[i].style.transform = `translateY(${y}px)`;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    // React 的 onWheel 是 passive 的:阻断滚动链(免得外层跟着滚)+ 归一化 deltaMode
    // (Firefox 行模式 deltaY≈3,不换算的话手动拨轮几乎不动)只能原生挂
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      offset.current += e.deltaMode === 1 ? e.deltaY * (ITEM_H / 2) : e.deltaMode === 2 ? e.deltaY * el.clientHeight : e.deltaY;
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("wheel", onWheel);
    };
  }, [total]);

  return (
    <div
      ref={listRef}
      data-skill-wheel
      aria-hidden
      // overflow-clip 而非 hidden:clip 从规范上禁止一切程序化滚动,
      // 贴边点击/聚焦不会把容器 scrollTop 拉走导致 mask 与卡片永久错位
      className="relative min-h-[140px] w-full flex-1 touch-none overflow-clip"
      style={{
        maskImage: "linear-gradient(transparent, black 18%, black 82%, transparent)",
        WebkitMaskImage: "linear-gradient(transparent, black 18%, black 82%, transparent)",
      }}
      onPointerEnter={() => { paused.current = true; }}
      onPointerLeave={() => { paused.current = false; dragY.current = null; }}
      onPointerDown={(e) => { paused.current = true; dragY.current = e.clientY; moved.current = 0; }}
      onPointerMove={(e) => {
        if (dragY.current === null) return;
        const dy = e.clientY - dragY.current;
        dragY.current = e.clientY;
        moved.current += Math.abs(dy);
        offset.current -= dy;
      }}
      onPointerUp={() => { dragY.current = null; }}
      onClickCapture={(e) => {
        if (moved.current > 8) {
          e.preventDefault();
          e.stopPropagation();
          moved.current = 0;
        }
      }}
    >
      {seq.map((skill, i) => {
        const Icon = iconForCategory(skill.category);
        return (
          <div
            key={`${skill.id}-${i}`}
            className="absolute left-0 top-0 w-full cursor-pointer py-[3px] after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-border/70 will-change-transform"
            style={{ height: ITEM_H, transform: `translateY(${((i * ITEM_H) % total) - ITEM_H}px)` }}
          >
            <button
              data-empty-skill={skill.id}
              type="button"
              tabIndex={-1}
              onClick={() => onPick(skill)}
              className="flex h-full w-full items-center gap-2.5 bg-transparent px-3 text-left transition-colors hover:bg-accent/60"
            >
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-muted text-muted-foreground">
                <Icon className="size-3.5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-semibold text-foreground">{skill.title}</span>
                <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">{skill.description}</span>
              </span>
            </button>
          </div>
        );
      })}
    </div>
  );
}

export default function SkillsEmptyState({ onPick, onShowAll, appliedBrandName, canvasImageCount }: SkillsEmptyStateProps) {
  const [skills, setSkills] = useState<CanvasSkill[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const nextSkills = await fetchSkills();
        if (!cancelled) {
          setSkills(nextSkills);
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

  const rotation = useMemo(() => buildRotation(skills), [skills]);

  // 「带我做一遍」的邀约 chip:只对「没做过 + 画布还空着」的人出,开始之后自己撤掉。
  // 放进 state 而不是在 render 里裸读 localStorage —— 裸读订阅不到,用户点了之后这枚 chip
  // 会一直挂着,直到某次无关的重渲染才消失。
  const [inviteGuided, setInviteGuided] = useState(() =>
    guidedInviteAvailable(canvasImageCount ?? 0, readSeen(GUIDED_STORAGE_KEY))
  );
  useEffect(() => {
    const hide = () => setInviteGuided(false);
    window.addEventListener(GUIDED_START_EVENT, hide);
    return () => window.removeEventListener(GUIDED_START_EVENT, hide);
  }, []);

  // 冷启动不该是一张名片,而是一本账:把系统已经知道的事实摆出来(全部来自已有 props,
  // 零新增请求)。没有任何已知事实时,这块整体不渲染,行为与从前逐字一致。
  // (⚠️这句「与从前逐字一致」说的是本 ledger 块,不含上面那枚新增的邀约 chip。)
  const ledger: string[] = [];
  if (appliedBrandName) ledger.push(`在用品牌 · ${appliedBrandName}`);
  if (canvasImageCount && canvasImageCount > 0) ledger.push(`画布上已有 ${canvasImageCount} 张素材`);

  return (
    <div data-skills-empty-state className="flex min-h-full flex-col">
      {/* 上下弹性垫片≈各 1/4:轮换区压在垂直居中约一半;面板矮时垫片自动让位给内容 */}
      <div className="flex-1" />
      <div className="flex flex-[2] flex-col gap-3">
        {ledger.length > 0 && (
          <div data-workspace-ledger className="shrink-0 rounded-lg border border-border bg-muted/40 px-3 py-2 text-[11px] text-muted-foreground">
            {ledger.join(" ／ ")}
            <span className="block mt-0.5">出图与文案会按这些设定来,不用再重复交代。</span>
          </div>
        )}
        {/* 画布已有素材时即刻收掉邀约:挂载时算的 inviteGuided 订阅不到后续拖图进画布 */}
        {inviteGuided && !canvasImageCount && (
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent(GUIDED_START_EVENT))}
            className="flex shrink-0 items-center gap-2 rounded-lg border border-dashed border-[#C94E58]/50 bg-[#C94E58]/10 px-3 py-2 text-left text-[12px] text-foreground transition-colors hover:bg-[#C94E58]/15"
          >
            第一次用？带我出第一张图
          </button>
        )}
        <div className="flex shrink-0 items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-sm font-semibold text-foreground">试试这些 Skills</div>
            <div className="mt-0.5 text-xs text-muted-foreground">选择一个方向继续创作</div>
          </div>
          <button
            data-empty-skill="__all__"
            type="button"
            onClick={onShowAll}
            className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-xs font-medium text-foreground hover:bg-accent"
          >
            <LibraryBig className="size-3.5" />
            全部
          </button>
        </div>

        {loading && (
          <div className="flex min-h-28 items-center justify-center rounded-lg border border-dashed border-border text-xs text-muted-foreground">
            <Loader2 className="mr-2 size-3.5 animate-spin" />
            加载 Skills
          </div>
        )}

        {!loading && error && (
          <div className="rounded-lg border border-dashed border-border px-3 py-4 text-xs text-muted-foreground">
            Skills 暂时不可用
          </div>
        )}

        {!loading && !error && rotation.length > 0 && <SkillWheel seq={rotation} onPick={onPick} />}
      </div>
      <div className="flex-1" />
    </div>
  );
}
