import { useEffect, useRef, useState } from "react";
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  FileUp,
  Globe2,
  MousePointer2,
  Pause,
  Play,
  Scan,
  Square,
  Trash2,
} from "lucide-react";
import { modes, type Clip, type StudioAction } from "../shared/studio";
import { IconButton, useLab, Rail } from "./ui";
type Dispatch = (action: StudioAction) => void;
function stamp(ms: number) {
  return (
    Math.floor(ms / 60000) +
    ":" +
    String(Math.floor(ms / 1000) % 60).padStart(2, "0") +
    "." +
    String(ms % 1000).padStart(3, "0")
  );
}
function Timeline({
  clip,
  index,
  seek,
  act,
  full,
}: {
  clip: Clip;
  index: number;
  seek: (i: number) => void;
  act: Dispatch;
  full: boolean;
}) {
  const { send, state } = useLab();
  const [zoom, enlarge] = useState(false);
  const [image, show] = useState("");
  const [comment, write] = useState("");
  const [half, slow] = useState(false);
  const [playing, play] = useState(false);
  const [error, fail] = useState("");
  const frames = clip.frames,
    last = frames.length - 1,
    frame = frames[index] ?? frames[0]!;
  const trace = clip.trace;
  function jump(i: number) {
    play(false);
    seek(Math.max(0, Math.min(i, last)));
  }
  useEffect(() => {
    let live = true;
    let handle: number | undefined;
    window.workbench
      .frame(clip.id, index)
      .then((url) => {
        if (!live) return;
        show(url);
        fail("");
        if (playing) {
          if (index >= last) {
            play(false);
            return;
          }
          handle = window.setTimeout(
            () => seek(index + 1),
            Math.max(15, (frames[index + 1]!.at - frame.at) * (half ? 2 : 1)),
          );
        }
      })
      .catch(() => {
        if (live) {
          fail("无法读取归档画面");
          play(false);
        }
      });
    return () => {
      live = false;
      window.clearTimeout(handle);
    };
  }, [clip.id, index, playing, half]);
  const largest = frames.reduce(
    (p, v, i) => (v.change > frames[p]!.change ? i : p),
    0,
  );
  return (
    <>
      <div className={"clip-stage" + (zoom ? " enlarged" : "")}>
        {image && <img src={image} alt={"参考帧 " + (index + 1)} />}
        <small>
          {clip.width} × {clip.height}
        </small>
        <button className="enlarge" onClick={() => enlarge(!zoom)}>
          {zoom ? "适应窗口" : "放大"}
        </button>
      </div>
      {error && <small className="bad">{error}</small>}
      {last > 0 && (
        <div
          className="playback"
          onKeyDown={(e) => {
            if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
              e.preventDefault();
              jump(index + (e.key === "ArrowRight" ? 1 : -1));
            }
          }}
        >
          <div className="activity-strip" aria-hidden>
            {frames.map((f, k) => (
              <i
                key={k}
                style={{
                  height: Math.min(100, 5 + Math.sqrt(f.change) * 30) + "%",
                  background: k <= index ? "var(--accent)" : undefined,
                }}
              />
            ))}
          </div>
          <input
            type="range"
            aria-label="定位参考帧"
            min={0}
            max={last}
            value={index}
            onChange={(e) => jump(e.target.valueAsNumber)}
          />
          <div className="row">
            <IconButton
              icon={ChevronLeft}
              disabled={!index}
              label="上一帧"
              onClick={() => jump(index - 1)}
            />
            <IconButton
              icon={playing ? Pause : Play}
              label={playing ? "暂停回放" : "播放片段"}
              onClick={() => {
                if (index === last) seek(0);
                play(!playing);
              }}
            />
            <IconButton
              icon={ChevronRight}
              label="下一帧"
              disabled={index === last}
              onClick={() => jump(index + 1)}
            />
            <button aria-pressed={half} onClick={() => slow(!half)}>
              {half ? "0.5×" : "1×"}
            </button>
            <span className="grow" />
            <code>
              {stamp(frame.at)}　{index + 1}/{frames.length}
            </code>
          </div>
          {clip.limited && (
            <small>当前显示最多 240 个样本，视频可从新起点再次导入。</small>
          )}
        </div>
      )}
      {full && (
        <>
          <div className="trace-metrics">
            <button onClick={() => jump(largest)}>
              <small>最大画面变化</small>
              <b>{frames[largest]!.change}%</b>
            </button>
            <span>
              <small>当前变化</small>
              <b>{frame.change}%</b>
            </span>
            <span>
              <small>最长帧间隔</small>
              <b>{trace ? trace.worst + " ms" : "未测量"}</b>
            </span>
          </div>
          {trace ? (
            <>
              <p className="minor">
                浏览器采样 {trace.ticks} 次，超过 50ms 有 {trace.slow}{" "}
                次，位置突变 {trace.jumps} 次，隐藏或移除 {trace.hidden}{" "}
                次，动画中断 {trace.interrupts} 次。需结合操作复核。
              </p>
              {trace.pointer?.length ? (
                <div className="drag-path">
                  <small>
                    拖动轨迹 · 相对选区　{trace.pointer.length} 个采样点
                  </small>
                  <svg
                    role="img"
                    aria-label="指针移动轨迹"
                    viewBox="0 0 400 76"
                  >
                    {trace.pointer.map((point, i, points) => {
                      const prev = points[i - 1];
                      const x = 8 + Math.max(0, Math.min(100, point.x)) * 3.84,
                        y = 6 + Math.max(0, Math.min(100, point.y)) * 0.64;
                      return (
                        <g key={i} opacity={point.at <= frame.at ? 1 : 0.28}>
                          {prev && point.step !== "down" && (
                            <line
                              x1={8 + Math.max(0, Math.min(100, prev.x)) * 3.84}
                              y1={6 + Math.max(0, Math.min(100, prev.y)) * 0.64}
                              x2={x}
                              y2={y}
                              stroke="currentColor"
                              strokeWidth="2"
                            />
                          )}
                          <circle
                            cx={x}
                            cy={y}
                            fill={
                              point.step === "down" ? "#098064" : "currentColor"
                            }
                            r={point.step === "move" ? 2 : 5}
                          />
                        </g>
                      );
                    })}
                  </svg>
                </div>
              ) : null}
              <div className="trace-events">
                {trace.events.map((e, k) => (
                  <button
                    key={k}
                    onClick={() =>
                      jump(
                        frames.reduce(
                          (best, f, i) =>
                            Math.abs(f.at - e.at) <
                            Math.abs(frames[best]!.at - e.at)
                              ? i
                              : best,
                          0,
                        ),
                      )
                    }
                  >
                    <code>{stamp(e.at)}</code>
                    {e.kind}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <p className="minor">
              媒体只有像素变化，无法推断浏览器是否掉帧。在当前页面录制可获得实测事件。
            </p>
          )}
          <div className="row">
            <input
              className="grow"
              aria-label="帧批注"
              maxLength={320}
              placeholder={"在 " + stamp(frame.at) + " 添加批注"}
              value={comment}
              onFocus={() => play(false)}
              onChange={(e) => write(e.target.value)}
            />
            <button
              className="soft"
              disabled={!comment.trim()}
              onClick={() => {
                act({ op: "comment", id: clip.id, index, body: comment });
                write("");
              }}
            >
              标记此帧
            </button>
          </div>
          {clip.notes.map((n) => (
            <div className="row" key={n.id}>
              <button className="text-action" onClick={() => jump(n.index)}>
                {stamp(frames[n.index]!.at)}
              </button>
              <span className="grow">{n.body}</span>
              <button
                className="text-action"
                disabled={!state.target}
                onClick={() =>
                  send({
                    type: "notes",
                    action: { op: "frameNote", clip: clip.id, note: n.id },
                  })
                }
              >
                加入本版走查
              </button>
              <IconButton
                icon={Trash2}
                label="删除帧批注"
                onClick={() =>
                  act({ op: "removeNote", id: clip.id, note: n.id })
                }
              />
            </div>
          ))}
        </>
      )}
    </>
  );
}
function Work({
  clip,
  full,
  act,
  go,
  applyColor,
}: {
  clip: Clip;
  full: boolean;
  act: Dispatch;
  go: (i: number) => void;
  applyColor: (v: string) => void;
}) {
  const { state, catalog, methods, send, open } = useLab(),
    study = clip.insight;
  const [index, seek] = useState(0);
  const [start, markIn] = useState(study?.range[0] ?? 0);
  const [end, markOut] = useState(study?.range[1] ?? clip.frames.length - 1);
  const [intent, describe] = useState(
    study?.intent ?? clip.notes[0]?.body ?? "",
  );
  const [mode, setMode] = useState(
    Math.max(
      0,
      modes.findIndex((m) => m === study?.mode),
    ),
  );
  const [ref, choose] = useState(study?.refs[0] ?? "");
  const [model, setModel] = useState("");
  const [rules, select] = useState(study?.rules ?? []);
  useEffect(() => {
    if (study) {
      choose(study.refs[0] ?? "");
      select(study.rules);
    }
  }, [study?.thread]);
  const input = {
    id: clip.id,
    start,
    end,
    mode: modes[mode]!,
    intent: intent.trim(),
  };
  const ready =
    state.connection.phase === "online" &&
    !!state.target &&
    !state.studio.busy &&
    state.task?.status !== "running";
  const duplicate = state.versions
    .find(
      (v) =>
        v.id === state.cards.find((c) => c.id === state.current)?.versionId,
    )
    ?.parts.some((p) => p.selector === state.target?.selector);
  const matches =
    study &&
    study.target === state.target?.selector &&
    study.intent === input.intent &&
    study.range[0] === start &&
    study.range[1] === end &&
    study.mode === input.mode;
  const family =
    state.target?.groupKind === "segments" || state.target?.role === "methods"
      ? "tabs/"
      : null;
  const choices = [
    ...new Set([
      ...(study?.refs ?? []),
      ...catalog
        .filter((c) =>
          family ? c.id.startsWith(family) : state.compatible.includes(c.id),
        )
        .map((c) => c.id),
    ]),
  ];
  const selected = catalog.find((c) => c.id === ref);
  return (
    <>
      <Timeline clip={clip} index={index} seek={seek} act={act} full={full} />
      {clip.frames.length > 1 && (
        <div className="row marks-line">
          <button onClick={() => markIn(index)}>设为起点</button>
          <code className="grow">
            {start + 1} – {end + 1} 帧
          </code>
          <button onClick={() => markOut(index)}>设为终点</button>
        </div>
      )}
      <div className="row ref-colors">
        {clip.palette.map((color) => (
          <button
            key={color}
            title={"用作主题品牌色 " + color}
            aria-label={"应用颜色 " + color}
            style={{ background: color }}
            onClick={() => applyColor(color)}
          />
        ))}
        <span className="grow" />
        <button className="text-action" onClick={() => go(full ? 1 : 2)}>
          {full ? "查看参考" : "逐帧查看"}
        </button>
      </div>
      {state.active ? (
        <>
          <div className="row">
            <strong className="grow truncate">
              {state.target?.selector ?? "选择要修改的部件"}
            </strong>
            <button className="soft" onClick={() => send({ type: "pick" })}>
              <MousePointer2 />
              {state.picking ? "取消拾取" : "拾取目标"}
            </button>
          </div>
          {state.target?.parentGroups.map((g) => (
            <button
              className="text-action"
              onClick={() => send({ type: "parent", id: g.selector })}
              key={g.selector}
            >
              选择所在分组 · {g.selector}
            </button>
          ))}
          <Rail
            label="参考任务"
            className="studio-switch"
            items={modes.map((name) => ({ name }))}
            active={mode}
            onSelect={setMode}
          />
          <textarea
            rows={3}
            maxLength={320}
            aria-label="参考意图"
            placeholder="描述触发动作、需要保留的行为和预期终态…"
            value={intent}
            onChange={(e) => describe(e.target.value)}
          />
          <small>
            只把数值特征、选段批注、设计意图和已启用经验交给
            Codex。原始画面仅在本机展示。
          </small>
          <button
            className="soft"
            disabled={!ready || !intent.trim() || start > end}
            onClick={() => act({ op: "analyze", ...input })}
          >
            <Scan />
            {matches ? "重新分析" : "分析并匹配参考"}
          </button>
          {start > end && <small className="bad">起点不能晚于终点。</small>}
          {state.connection.phase !== "online" && (
            <small>请先连接 Codex。</small>
          )}
          {study && (
            <section className="insight">
              <strong>
                Codex 分析　<small>{study.tokens} tokens</small>
              </strong>
              {(
                [
                  ["实测", study.observed],
                  ["推测", study.inferred],
                  ["实现", study.steps],
                  ["复核", study.risks],
                ] as const
              ).map(([k, v]) => (
                <p key={k}>
                  <b>{k}</b>
                  {v}
                </p>
              ))}
              <div className="suggested">
                {study.rules.map((key) => (
                  <button
                    key={key}
                    aria-pressed={rules.includes(key)}
                    title={methods.find((m) => m.id === key)?.explain}
                    onClick={() =>
                      select(
                        rules.includes(key)
                          ? rules.filter((r) => r !== key)
                          : [...rules, key],
                      )
                    }
                  >
                    {methods.find((m) => m.id === key)?.title}
                  </button>
                ))}
              </div>
              <select
                aria-label="匹配组件"
                value={ref}
                onChange={(e) => choose(e.target.value)}
              >
                {choices.map((id) => (
                  <option key={id} value={id}>
                    {study.refs.includes(id) ? "推荐 · " : ""}
                    {catalog.find((c) => c.id === id)?.name} · {id}
                  </option>
                ))}
              </select>
              <small>
                {selected?.summary}　{selected?.license}
              </small>
              <select
                aria-label="创作模型"
                value={model}
                onChange={(e) => setModel(e.target.value)}
              >
                <option value="">默认模型</option>
                {state.connection.models.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
              {!matches && <small>片段或目标已变化，请重新分析。</small>}
              {duplicate && (
                <small>将在当前底版上更新交互，保留其他部件。</small>
              )}
              <button
                className="solid"
                disabled={!matches || !ready || !ref}
                onClick={() =>
                  act({ op: "create", ...input, model, ref, rules })
                }
              >
                生成参考候选
              </button>
              {state.task && (
                <button className="text-action" onClick={() => open("jobs")}>
                  {state.task.phase} · 查看任务
                </button>
              )}
            </section>
          )}
        </>
      ) : (
        <p className="minor">
          参考已就绪。从左侧打开目标项目后，在设计台中拾取部件。
        </p>
      )}
    </>
  );
}
export function ReferencePanel({
  frames,
  act,
  go,
  applyColor,
}: {
  frames: boolean;
  act: Dispatch;
  go: (n: number) => void;
  applyColor: (v: string) => void;
}) {
  const { state } = useLab(),
    data = state.studio,
    clip = data.clips.find((c) => c.id === data.clip);
  const [url, paste] = useState("");
  const [offset, skip] = useState(0);
  const upload = useRef<HTMLInputElement>(null);
  const submit = (f?: File) => {
    if (f) act({ op: "file", file: window.workbench.pathOf(f), offset });
  };
  return (
    <div
      className="scroll-pane studio-body"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        submit(e.dataTransfer.files[0]);
      }}
    >
      {!frames && (
        <details className="file-input" open={!clip}>
          <summary>
            <ChevronRight />
            导入参考
          </summary>
          <input
            type="file"
            hidden
            aria-label="导入视频或图片"
            ref={upload}
            accept="image/png,image/jpeg,video/mp4,video/webm,.mov,.mkv"
            onChange={(e) => {
              submit(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          <button
            className="drop-button"
            onClick={() => upload.current?.click()}
          >
            <FileUp />
            拖入或选择视频、截图
          </button>
          <div className="row">
            <label className="grow">视频起点（秒）</label>
            <input
              type="number"
              aria-label="视频起点"
              min={0}
              max={7200}
              value={offset}
              onChange={(e) => skip(e.target.valueAsNumber || 0)}
            />
          </div>
          <div className="row">
            <input
              className="grow"
              aria-label="参考网址"
              placeholder="公开 HTTPS 网址或项目路由"
              value={url}
              onChange={(e) => paste(e.target.value)}
            />
            <button
              className="soft"
              disabled={!url.trim()}
              onClick={() => act({ op: "site", url })}
            >
              <Globe2 />
              采集网页
            </button>
          </div>
          <small>
            网页在隔离窗口只读加载，同源资源可用。请使用有权参考的公开内容。
          </small>
        </details>
      )}
      <div className="row">
        <button
          className="soft grow"
          disabled={!state.active || state.recording}
          onClick={() => act({ op: "shot" })}
        >
          <Camera />
          截取当前页
        </button>
        <button
          className={"grow " + (state.recording ? "danger" : "solid")}
          disabled={!state.active}
          onClick={() => act({ op: state.recording ? "finish" : "start" })}
        >
          {state.recording ? <Square /> : <Clapperboard />}
          {state.recording ? "结束采样" : "录制操作"}
        </button>
      </div>
      {state.recording && (
        <p className="studio-hint">
          请在页面上执行动作。采样会遮蔽表单文字，不记录按键内容。
        </p>
      )}
      {clip ? (
        <>
          <div className="row">
            <select
              className="grow"
              aria-label="参考素材"
              value={clip.id}
              onChange={(e) => act({ op: "clip", id: e.target.value })}
            >
              {data.clips.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.kind} · {c.title} · {c.frames.length} 帧
                </option>
              ))}
            </select>
            <IconButton
              label="从列表移除"
              icon={Trash2}
              onClick={() => act({ op: "forgetClip", id: clip.id })}
            />
          </div>
          <Work
            key={clip.id}
            clip={clip}
            full={frames}
            act={act}
            go={go}
            applyColor={applyColor}
          />
        </>
      ) : (
        <p className="minor">
          {frames
            ? "录制真实交互后可查看帧间隔、动画中断与布局变化。"
            : "可在打开项目之前先导入参考。素材可与网页并排查看。"}
        </p>
      )}
    </div>
  );
}
