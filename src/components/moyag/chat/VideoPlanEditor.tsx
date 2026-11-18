"use client";

import { useMemo, useState } from "react";

/**
 * 视频分镜编辑卡:把大脑在方案气泡里写的**散文分镜**(镜头N + 画面/风格/旁白 等字段)解析成
 * 逐字段可编辑的卡片。改完「应用修改」→ 组一条"严格按此重排"的消息交给大脑,走**现有确认门/重排流程**;
 * 「确认生成」→ 发"确认"。**纯前端、零后端**。
 *
 * ⚠️为什么解析散文而不是结构化字段:实测大脑把详细脚本写进气泡散文(镜头N\n· 画面：…\n· 风格：…),
 * 并不稳定填 propose_plan 的结构化字段——所以卡片必须认气泡里那份散文,那才是用户看到、也真实存在的数据。
 */
export interface ShotField {
  key: string;
  value: string;
}
export interface EditableShot {
  label: string;
  fields: ShotField[];
}

const SHOT_HEADER = /镜头\s*\d+/;
/** 允许出现在镜头下、且值得编辑的字段名(白名单挡掉正文噪声)。 */
const SHOT_FIELD_KEYS = ["画面", "风格", "旁白", "运镜", "景别", "光影", "节奏", "动作", "字幕", "音乐"];

/** 从方案散文解析视频分镜。无「镜头N」结构 → 返回 [](图片方案/普通回复不受影响)。纯函数,可测。 */
export function parseVideoShots(content: string): EditableShot[] {
  const text = content || "";
  if (!SHOT_HEADER.test(text)) return [];
  const shots: EditableShot[] = [];
  let cur: EditableShot | null = null;
  for (const raw of text.split("\n")) {
    const line = raw.replace(/\s+$/, "");
    const head = line.match(/^\s*[·•\-*\d.、]*\s*(镜头\s*\d+)/);
    if (head) {
      cur = { label: head[1].replace(/\s+/g, ""), fields: [] };
      shots.push(cur);
      continue;
    }
    if (!cur) continue;
    const f = line.match(/^\s*[·•\-*]*\s*([一-龥A-Za-z]{1,4})[：:]\s*(.+)$/);
    if (f && SHOT_FIELD_KEYS.includes(f[1])) {
      cur.fields.push({ key: f[1], value: f[2].trim() });
    }
  }
  return shots.filter((s) => s.fields.length > 0);
}

/** 把编辑后的镜头组成给大脑的严格重排指令。 */
export function buildReplanMessage(shots: EditableShot[]): string {
  const lines = shots.map((s) => `${s.label}：` + s.fields.map((f) => `${f.key}=${f.value.trim()}`).join("；"));
  return `请严格按我调整后的分镜重新登记视频方案并让我确认——每镜的字段内容一字不改、镜头顺序不动、不要自行增删镜头:\n${lines.join("\n")}`;
}

export default function VideoPlanEditor({
  content,
  onSend,
}: {
  content: string;
  onSend: (text: string) => void;
}) {
  const initial = useMemo(() => parseVideoShots(content), [content]);
  const [shots, setShots] = useState<EditableShot[]>(initial);

  if (!initial.length) return null;

  const patch = (si: number, fi: number, value: string) =>
    setShots((cur) =>
      cur.map((s, i) => (i === si ? { ...s, fields: s.fields.map((f, j) => (j === fi ? { ...f, value } : f)) } : s)),
    );

  const dirty = shots.some((s, i) => s.fields.some((f, j) => f.value !== initial[i].fields[j].value));

  return (
    <div className="mt-3 rounded-xl border border-gray-200 bg-gray-50/70 p-3 text-[13px]">
      <div className="mb-2 font-medium text-gray-700">分镜编辑（改完点「应用修改」，或直接「确认生成」）</div>
      <div className="space-y-3">
        {shots.map((s, si) => (
          <div key={si} className="rounded-lg border border-gray-200 bg-white p-2.5">
            <div className="mb-1.5 font-medium text-gray-800">{s.label}</div>
            {s.fields.map((f, fi) => (
              <div key={fi} className="mb-2 last:mb-0">
                <label className="mb-0.5 block text-[12px] text-gray-500">{f.key}</label>
                <textarea
                  className="w-full resize-none rounded-md border border-gray-200 px-2 py-1.5 text-[13px] leading-snug outline-none focus:border-gray-400"
                  rows={f.value.length > 34 ? 2 : 1}
                  value={f.value}
                  onChange={(e) => patch(si, fi, e.target.value)}
                />
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center gap-2">
        <button
          type="button"
          disabled={!dirty}
          onClick={() => onSend(buildReplanMessage(shots))}
          className="rounded-lg bg-gray-900 px-3 py-1.5 text-[13px] font-medium text-white disabled:opacity-40"
        >
          应用修改
        </button>
        <button
          type="button"
          onClick={() => onSend("确认")}
          className="rounded-lg border border-gray-300 px-3 py-1.5 text-[13px] font-medium text-gray-700 hover:bg-gray-100"
        >
          确认生成
        </button>
        {dirty && <span className="text-[12px] text-amber-600">改动未应用</span>}
      </div>
    </div>
  );
}
