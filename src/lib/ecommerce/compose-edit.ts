/**
 * 信息图「改字面板」的纯逻辑:把 ComposeData 摊成表单字段,再把改动收回成路由要的补丁。
 *
 * 抽成纯函数是为了能测——面板本身是薄壳。同时这也是**唯一一处**定义「哪些字算可改的字」,
 * 与路由的 EDITABLE_KEYS 各管一段:这里管"摊给用户看什么",那里管"服务端认什么",
 * 两边都收窄,少任何一边都不至于把骨架字段放出去。
 */
import type { ComposeData } from "./compose/svg-templates";

/** 九槽既有的「留空待填」约定,不另发明一套(sanity-lint / 确认门回显用的都是它) */
const BLANK = "__";

export interface EditableField {
  /** `headline` / `points.0.text` / `specTable.1.value` 这种点分路径 */
  path: string;
  /** 给人看的标签 */
  label: string;
  value: string;
  /** 值是 `__` 占位 = 我们按品类常识预填不了、等商家填(§3.5 的 B/C 档) */
  needsInput: boolean;
  /** 说明行这类长文本,面板用多行输入 */
  multiline?: boolean;
}

const field = (path: string, label: string, value: unknown, multiline = false): EditableField | null => {
  if (typeof value !== "string") return null;
  return { path, label, value, needsInput: value.trim() === BLANK, multiline };
};

/**
 * 摊平。**只摊文字**——kind/width/height/accent 不是文字,也不许改(它们决定画幅与内存分配)。
 * 顺序即面板里的显示顺序:先标题,再逐条要点/参数,最后脚注。
 */
export function toEditableFields(data: ComposeData): EditableField[] {
  const out: EditableField[] = [];
  const push = (f: EditableField | null) => {
    if (f) out.push(f);
  };

  push(field("headline", "大标题", data.headline));
  push(field("subhead", "副标题", data.subhead));

  (data.points ?? []).forEach((p, i) => {
    push(field(`points.${i}.text`, `第 ${i + 1} 条卖点`, p?.text));
    push(field(`points.${i}.desc`, `第 ${i + 1} 条说明`, p?.desc, true));
  });

  (data.specTable ?? []).forEach((r, i) => {
    push(field(`specTable.${i}.label`, `第 ${i + 1} 项名称`, r?.label));
    push(field(`specTable.${i}.value`, `第 ${i + 1} 项数值`, r?.value));
  });

  (data.dimLines ?? []).forEach((d, i) => {
    push(field(`dimLines.${i}.text`, `第 ${i + 1} 条尺寸标注`, d?.text));
  });

  push(field("footnote", "脚注", data.footnote));
  return out;
}

/** 路径 → 顶层字段名。认不出返回 null(不凭空造字段)。 */
function topLevelOf(path: string, data: ComposeData): "points" | "specTable" | "dimLines" | "headline" | "subhead" | "footnote" | null {
  if (path === "headline" || path === "subhead" || path === "footnote") return path;
  const [head, idxRaw, key] = path.split(".");
  if (!key) return null;
  const idx = Number(idxRaw);
  if (!Number.isInteger(idx) || idx < 0) return null;
  if (head === "points" && idx < (data.points ?? []).length && (key === "text" || key === "desc")) return "points";
  if (head === "specTable" && idx < (data.specTable ?? []).length && (key === "label" || key === "value")) return "specTable";
  if (head === "dimLines" && idx < (data.dimLines ?? []).length && key === "text") return "dimLines";
  return null;
}

/**
 * 把「路径 → 新值」收成补丁。
 * ⭐ 数组字段按**整字段**回传(路由那边是整字段覆盖):只改了第 2 条说明,也要把整个 points 带上,
 * 否则覆盖回去会把第 1 条弄丢。反过来,**没被碰过的顶层字段绝不进补丁** —— 进了就等于
 * 拿面板里的一份旧快照去覆盖服务端,把别处的改动冲掉。
 */
export function applyFieldEdits(data: ComposeData, edits: Record<string, string>): Record<string, unknown> {
  const touched = new Set<string>();
  // 深拷贝待改的数组,别就地改调用方的对象
  const next: Record<string, unknown> = {
    points: (data.points ?? []).map((p) => ({ ...p })),
    specTable: (data.specTable ?? []).map((r) => ({ ...r })),
    dimLines: (data.dimLines ?? []).map((d) => ({ ...d })),
    headline: data.headline,
    subhead: data.subhead,
    footnote: data.footnote,
  };

  for (const [path, value] of Object.entries(edits)) {
    const top = topLevelOf(path, data);
    if (!top) continue; // 骨架字段与认不出的路径一律丢弃
    if (top === "headline" || top === "subhead" || top === "footnote") {
      next[top] = value;
    } else {
      const [, idxRaw, key] = path.split(".");
      (next[top] as Array<Record<string, unknown>>)[Number(idxRaw)][key] = value;
    }
    touched.add(top);
  }

  const patch: Record<string, unknown> = {};
  for (const key of touched) patch[key] = next[key];
  return patch;
}
