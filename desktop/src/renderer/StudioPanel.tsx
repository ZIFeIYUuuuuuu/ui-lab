import { useState, useEffect } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  BookOpen,
  Check,
  ChevronRight,
  Clapperboard,
  Copy,
  Download,
  FileCode2,
  Heart,
  Layers,
  Palette,
  RotateCcw,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useLab, IconButton, Rail } from "./ui";
import {
  drawThemes,
  contrast,
  starter,
  themeCSS,
  themePresets,
  type Theme,
  type StudioAction,
  type Feedback,
  swatches,
} from "../shared/studio";
import { ReferencePanel } from "./StudioReference";
import "./studio.css";
type Dispatch = (event: StudioAction) => void;
const titles = ["主题", "参考", "逐帧", "偏好", "规范"];
const symbols = [Palette, Layers, Clapperboard, Heart, BookOpen];
const options = {
  font: ["系统", "苹方", "宋体", "等宽"],
  latin: ["系统", "Helvetica", "Georgia", "Menlo"],
  icons: ["原图标", "线性", "圆角线性"],
  curve: ["平滑", "利落", "弹性"],
  variant: ["柔和", "描边", "实心"],
};
const sections: [
  string,
  Array<[keyof Theme, string, number?, number?, number?]>,
][] = [
  [
    "字体与排版",
    [
      ["font", "中文字体"],
      ["latin", "英文字体"],
      ["size", "字号", 13, 20],
      ["weight", "字重", 400, 700, 50],
      ["leading", "行高 %", 130, 200],
    ],
  ],
  [
    "间距与形态",
    [
      ["step", "间距基数", 3, 10],
      ["padding", "页面留白", 12, 66],
      ["radius", "圆角", 0, 28],
      ["stroke", "边框", 0, 3],
      ["shadow", "阴影", 0, 3],
    ],
  ],
  [
    "图标与组件",
    [
      ["icons", "图标风格"],
      ["icon", "图标尺寸", 14, 24],
      ["line", "图标描边", 1, 3],
      ["variant", "组件变体"],
    ],
  ],
  [
    "动效与版式",
    [
      ["ms", "时长 ms", 0, 480, 10],
      ["curve", "缓动曲线"],
      ["strength", "按压位移", 0, 5],
      ["width", "容器宽度", 1024, 1920, 8],
      ["columns", "列表栏数", 1, 3],
    ],
  ],
];
function ThemeEditor({
  value,
  update,
  act,
  go,
}: {
  value: Theme;
  update: (theme: Theme) => void;
  act: Dispatch;
  go: (n: number) => void;
}) {
  const { state } = useLab(),
    d = state.studio;
  const [route, choose] = useState(d.preview ?? d.routes[0] ?? "/");
  const [decks, replace] = useState(themePresets);
  useEffect(() => {
    if (
      !d.preview ||
      d.preview !== route ||
      !d.previewTheme ||
      !value.name.trim() ||
      JSON.stringify(value) === JSON.stringify(d.previewTheme)
    )
      return;
    const timer = window.setTimeout(
      () => act({ op: "preview", value, route }),
      180,
    );
    return () => window.clearTimeout(timer);
  }, [value, d.preview, route]);
  const draft = (delta: Partial<Theme>) => update({ ...value, ...delta });
  const ratio = contrast(value.ink, value.paper);
  return (
    <>
      <div className="scroll-pane studio-body">
        <div className="row">
          <strong className="grow">整套主题</strong>
          <button
            className="text-action"
            onClick={() => replace(drawThemes(value))}
          >
            <Sparkles />
            再抽三套
          </button>
          <select
            aria-label="已保存的主题"
            value=""
            onChange={(e) => {
              const selected = d.themes.find((t) => t.name === e.target.value);
              if (selected) update(selected);
            }}
          >
            <option value="">项目收藏 · {d.themes.length}</option>
            {d.themes.map((t) => (
              <option key={t.name}>{t.name}</option>
            ))}
          </select>
        </div>
        <div className="themes">
          {decks.map((t) => (
            <button
              key={t.name}
              aria-pressed={value.name === t.name}
              onClick={() => update(t)}
            >
              <div>
                {swatches.slice(0, 4).map((k) => (
                  <i key={k} style={{ background: t[k] }} />
                ))}
              </div>
              {t.name}
            </button>
          ))}
        </div>
        <div className="row">
          <input
            placeholder="给主题命名"
            aria-label="主题名称"
            maxLength={42}
            className="grow"
            value={value.name}
            onChange={(e) => draft({ name: e.target.value })}
          />
          <button
            className="soft"
            disabled={!value.name.trim()}
            onClick={() => act({ op: "saveTheme", value })}
          >
            <Bookmark />
            保存主题
          </button>
        </div>
        <div className="row">
          <strong className="grow">色彩系统</strong>
          <small className={ratio < 4.5 ? "bad" : ""}>
            正文对比度 {ratio.toFixed(2)} ∶ 1
          </small>
        </div>
        <div className="paint-grid">
          {swatches.map((k, i) => (
            <label key={k}>
              <input
                aria-label={
                  [
                    "品牌色",
                    "页面背景",
                    "正文色",
                    "辅助色",
                    "成功色",
                    "警示色",
                  ][i]
                }
                type="color"
                value={value[k]}
                onChange={(e) => draft({ [k]: e.target.value })}
              />
              <span>
                {["品牌", "背景", "正文", "辅助", "成功", "警示"][i]}
                <code>{value[k]}</code>
              </span>
            </label>
          ))}
        </div>
        {sections.map(([title, rows], index) => (
          <details key={title} open={index === 0}>
            <summary>
              <ChevronRight />
              {title}
            </summary>
            <div className="knobs">
              {rows.map(([key, label, min, max, step]) => (
                <label key={key}>
                  {label}
                  {min != null ? (
                    <>
                      <input
                        aria-label={label}
                        type="range"
                        min={min}
                        max={max}
                        step={step ?? 1}
                        value={value[key]}
                        onChange={(e) =>
                          draft({ [key]: e.target.valueAsNumber })
                        }
                      />
                      <output>{value[key]}</output>
                    </>
                  ) : (
                    <select
                      aria-label={label}
                      value={value[key]}
                      onChange={(e) => draft({ [key]: e.target.value })}
                    >
                      {options[key as keyof typeof options].map((o) => (
                        <option key={o}>{o}</option>
                      ))}
                    </select>
                  )}
                </label>
              ))}
            </div>
          </details>
        ))}
        <button
          className="text-action"
          onClick={() => act({ op: "tokens", value })}
        >
          <Copy />
          复制完整 CSS
        </button>
        <p className="minor">
          主题预览在独立页面打开，保留当前选中的底版。预览时调参会实时更新。图标样式调整现有描边
          SVG。保存同名主题会更新项目收藏。
        </p>
      </div>
      <footer className="studio-foot">
        <div className="row">
          <input
            className="grow"
            list="theme-routes"
            value={route}
            aria-label="主题预览路由"
            onChange={(e) => choose(e.target.value)}
          />
          <datalist id="theme-routes">
            {d.routes.map((r) => (
              <option key={r} value={r} />
            ))}
          </datalist>
          <button
            className="soft"
            disabled={!state.active || !value.name.trim()}
            onClick={() => act({ op: "preview", value, route })}
          >
            预览主题
          </button>
        </div>
        <div className="row">
          <button disabled={!d.preview} onClick={() => act({ op: "reset" })}>
            <RotateCcw />
            返回底版
          </button>
          <button className="solid grow" onClick={() => go(4)}>
            <FileCode2 />
            生成项目规范
          </button>
        </div>
      </footer>
    </>
  );
}
function Opinion({ item, act }: { item: Feedback; act: Dispatch }) {
  const [reason, change] = useState(item.reason);
  const { state, send, open, methods, catalog } = useLab();
  const version = state.versions.find((v) => v.id === item.version);
  return (
    <div className="opinion">
      <div className="row">
        <b>{item.kind}</b>
        <span className="truncate grow">{item.label}</span>
        <button
          aria-pressed={item.enabled}
          onClick={() => act({ op: "enable", id: item.id })}
        >
          {item.enabled ? "参与推荐" : "已停用"}
        </button>
        <IconButton
          icon={Trash2}
          label="删除这条经验"
          onClick={() => act({ op: "dropFeedback", id: item.id })}
        />
      </div>
      <small>
        {item.route}　{new Date(item.time).toLocaleString("zh-CN")}
      </small>
      <textarea
        rows={2}
        aria-label="编辑经验"
        value={reason}
        maxLength={320}
        onChange={(e) => change(e.target.value)}
      />
      <div className="row">
        {version && (
          <button
            className="text-action"
            disabled={!version.available}
            onClick={() => {
              open("design");
              send({
                type: "design",
                action: { op: "restore", id: version.id },
              });
            }}
          >
            打开来源 <ArrowUpRight />
          </button>
        )}
        <span className="grow" />
        <button
          disabled={!reason.trim() || reason === item.reason}
          onClick={() =>
            act({ op: "edit", id: item.id, kind: item.kind, reason })
          }
        >
          保存修改
        </button>
      </div>
      <details>
        <summary>
          <ChevronRight />
          来源与适用依据
        </summary>
        <small>
          {item.auto ? "自动记录 · " : ""}
          {item.version ?? item.run}
        </small>
        {item.refs.map((id) => (
          <p key={id}>
            {catalog.find((c) => c.id === id)?.name} · {id}
          </p>
        ))}
        {item.rules.map((id) => (
          <p key={id}>{methods.find((m) => m.id === id)?.title ?? id}</p>
        ))}
      </details>
    </div>
  );
}
function Preferences({ act }: { act: Dispatch }) {
  const { state } = useLab();
  const [id, select] = useState(
    state.cards.find((c) => c.id === state.current)?.versionId ??
      state.versions.at(-1)?.id ??
      "",
  );
  const [kind, setKind] = useState<Feedback["kind"]>("采纳");
  const [reason, change] = useState("");
  const entries = state.studio.feedback;
  return (
    <div className="scroll-pane studio-body">
      <strong>本项目的设计偏好</strong>
      <p className="minor">
        仅启用的经验会用于本项目的下一次 Codex
        创作和规范。预检失败单独记录，默认停用。
      </p>
      <select
        aria-label="评价版本"
        value={id}
        onChange={(e) => select(e.target.value)}
      >
        {state.versions.map((v, i) => (
          <option key={v.id} value={v.id}>
            V{i + 1} · {v.name}
          </option>
        ))}
      </select>
      <Rail
        label="判断"
        className="studio-switch"
        items={["采纳", "放弃", "失败"].map((name) => ({ name }))}
        active={["采纳", "放弃", "失败"].indexOf(kind)}
        onSelect={(i) => setKind((["采纳", "放弃", "失败"] as const)[i]!)}
      />
      <textarea
        aria-label="选择理由"
        maxLength={320}
        rows={3}
        value={reason}
        onChange={(e) => change(e.target.value)}
        placeholder="哪处细节改变了你的判断？写明动作、适用场景和取舍。"
      />
      <button
        className="solid"
        disabled={!id || !reason.trim()}
        onClick={() => {
          act({ op: "feedback", version: id, kind, reason });
          change("");
        }}
      >
        记录理由
      </button>
      <b>经验记录 · {entries.length}</b>
      {[...entries].reverse().map((item) => (
        <Opinion key={item.id} item={item} act={act} />
      ))}
    </div>
  );
}
function Documents({ value, act }: { value: Theme; act: Dispatch }) {
  const { state } = useLab();
  const [key, select] = useState("Design.md");
  const d = state.studio;
  useEffect(() => {
    if (state.active && value.name.trim()) act({ op: "docs", value });
  }, [state.active, value]);
  const text =
    d.documents?.[key] ??
    (key === "ui-lab.theme.css" ? themeCSS(value) : "挂载项目后可生成规范。");
  return (
    <>
      <div className="scroll-pane studio-body">
        <div className="row">
          <strong className="grow">{value.name}</strong>
          <small>{d.feedback.filter((v) => v.enabled).length} 条经验</small>
        </div>
        <p className="minor">
          主题与启用的依据会自动生成 CSS、设计说明、规则和项目
          Skill。写回只更新管理段，请在 Diff 核对。
        </p>
        <div className="document-nav">
          {Object.keys(d.documents ?? {}).map((p) => (
            <button key={p} aria-pressed={key === p} onClick={() => select(p)}>
              {p.split("/").pop()}
            </button>
          ))}
        </div>
        {d.draft && (
          <small title={d.draft}>
            已保存主题的本机规范草稿会随偏好更新。项目文件需审查后写回。
          </small>
        )}
        <pre>{text}</pre>
        {d.lastExport && <small>最近导出　{d.lastExport}</small>}
      </div>
      <footer className="studio-foot">
        <button
          className="soft"
          disabled={!state.active}
          onClick={() => act({ op: "export", value })}
        >
          <Download />
          导出规范包
        </button>
        <button
          className="solid"
          disabled={
            !state.active ||
            state.task?.status === "running" ||
            !value.name.trim()
          }
          onClick={() => act({ op: "publish", value })}
        >
          <Sparkles />
          生成主题与规范候选
        </button>
        <small>
          生成时使用当前底版和选区。验证通过并确认写回后才更新项目。
        </small>
      </footer>
    </>
  );
}
export function StudioPanel() {
  const { state, send, open } = useLab(),
    data = state.studio;
  const [current, go] = useState(!state.active || data.clip ? 1 : 0);
  const [value, update] = useState<Theme>(
    data.themes.find((t) => t.name === data.activeTheme) ?? starter,
  );
  const act: Dispatch = (action) => send({ type: "studio", action });
  const preview = data.preview;
  return (
    <aside className="inspector studio-pane">
      <div className="row studio-heading">
        <IconButton
          icon={ArrowLeft}
          label="离开设计台"
          onClick={() => open("design")}
        />
        <strong>设计台</strong>
        <span className="grow" />
        {state.cards.some((c) => c.id === state.current) && (
          <button
            className="text-action"
            onClick={() => {
              open("diff");
              send({ type: "prepare" });
            }}
          >
            <Check />
            审查差异
          </button>
        )}
        <button className="text-action" onClick={() => open("jobs")}>
          任务
        </button>
      </div>
      <Rail
        className="tab-rail studio-nav"
        label="设计台工具"
        items={titles.map((name, i) => ({ name, icon: symbols[i] }))}
        active={current}
        onSelect={(n) => {
          if (preview && n !== 0) act({ op: "reset" });
          go(n);
        }}
      />
      <section className="studio-view">
        {data.busy && (
          <div className="studio-hint">
            {data.busy}
            {data.busy.includes("Codex") && (
              <button onClick={() => act({ op: "cancelAnalysis" })}>
                取消分析
              </button>
            )}
          </div>
        )}
        {preview && (
          <div className="studio-hint truncate">
            独立预览 · {data.previewTheme?.name}　{preview}
          </div>
        )}
        {current === 0 ? (
          <ThemeEditor
            value={value}
            update={update}
            act={act}
            go={(n) => {
              act({ op: "reset" });
              go(n);
            }}
          />
        ) : current === 3 ? (
          <Preferences act={act} />
        ) : current === 4 ? (
          <Documents act={act} value={value} />
        ) : (
          <ReferencePanel
            frames={current === 2}
            act={act}
            go={go}
            applyColor={(brand) => {
              update({ ...value, brand });
              go(0);
            }}
          />
        )}
      </section>
    </aside>
  );
}
