import React, { useState } from "react";
import {
  ArrowDownToLine,
  Clipboard,
  FileDiff,
  Heart,
  RotateCcw,
  Share2,
} from "lucide-react";
import { Icon, number, origins } from "./panel-controls";
function Lineage({ s }) {
  const ancestors = [];
  let item = s.version;
  while (item?.parent && ancestors.length < 60) {
    ancestors.push(item);
    item = s.get(item.parent);
  }
  if (!ancestors.length) return null;
  return (
    <details className="nl-fold">
      <summary>查看组合过程 · {ancestors.length} 步</summary>
      {ancestors.reverse().map((v) => (
        <button
          className="nl-item"
          key={v.id}
          onClick={() => {
            s.choose(v.id);
            s.setPanel(s.review ? "" : "preview");
          }}
        >
          <span>
            {number(v)}　{v.target.label}
            <small style={{ display: "block" }}>
              {v.name} ·{" "}
              {v.from ? "合入 " + number(s.get(v.from)) : origins[v.source]}
            </small>
          </span>
        </button>
      ))}
    </details>
  );
}
export function History({ s }) {
  const [scope, change] = useState(""),
    [archived, archive] = useState(false);
  const list = s.state.versions,
    archiveIds = s.state.archived || [];
  const rows = list.filter(
    (v) =>
      (s.favoriteOnly
        ? s.state.favorites.includes(v.id)
        : archiveIds.includes(v.batch) === archived) &&
      (!scope || scope === v.target.selector),
  );
  const allScopes = new Map(
    list.map((x) => [x.target.selector, x.target.label]),
  );
  return (
    <>
      <div className="nl-line">
        <button
          onClick={() => {
            s.choose("original");
            s.clearMode();
          }}
        >
          回到原版
        </button>
        <button
          aria-pressed={s.favoriteOnly}
          onClick={() => s.filter(!s.favoriteOnly)}
        >
          <Heart size={14} />
          只看收藏
        </button>
      </div>
      <Lineage s={s} />
      <div className="nl-line">
        <select
          aria-label="筛选部件"
          value={scope}
          onChange={(e) => change(e.target.value)}
        >
          <option value="">全部部件 · {rows.length}</option>
          {Array.from(allScopes.entries()).map(([k, n]) => (
            <option key={k} value={k}>
              {n}
            </option>
          ))}
        </select>
        {!s.favoriteOnly && (
          <button aria-pressed={archived} onClick={() => archive(!archived)}>
            {archived ? "返回最近" : "归档 · " + archiveIds.length}
          </button>
        )}
      </div>
      {s.target && !s.review && (
        <p>
          从下方合入「{s.target.label}」，其余部分沿用 {number(s.version)}。
        </p>
      )}
      {rows.length === 0 && <p>这里还没有版本。</p>}
      {rows.map((v, i) => (
        <div
          key={v.id}
          className={"nl-record " + (v.id === s.id ? "current" : "")}
        >
          <div className="nl-line">
            <b>
              {number(v)} · {v.name}
            </b>
            {!s.review && (
              <Icon
                label={s.state.favorites.includes(v.id) ? "取消收藏" : "收藏"}
                icon={Heart}
                className={s.state.favorites.includes(v.id) ? "nl-liked" : ""}
                onClick={() => s.run("favorite", { id: v.id })}
              />
            )}
          </div>
          <small>
            {origins[v.source]} · {v.target.label} · 基于{" "}
            {number(s.get(v.parent))}
            {v.from ? " ← " + number(s.get(v.from)) : ""}
            {s.state.base === v.id ? " · 已留用" : ""}
          </small>
          <div className="nl-line">
            <button
              onClick={() => {
                s.choose(v.id);
                s.setPanel(s.review ? "" : "preview");
              }}
            >
              查看
            </button>
            <button
              disabled={v.id === s.id}
              onClick={() => {
                s.setCompare(v.id);
                s.setPanel("");
              }}
            >
              对比
            </button>
            {!s.review && s.target && (
              <button
                disabled={s.busy || v.id === s.id || s.status}
                onClick={() => s.draw("mix", { from: v.id })}
              >
                合入部件
              </button>
            )}
          </div>
          {!s.review && rows[i + 1]?.batch !== v.batch && (
            <button
              className="nl-link"
              onClick={() => s.run("archive", { id: v.id })}
            >
              {archiveIds.includes(v.batch) ? "恢复这组" : "归档这组"}
            </button>
          )}
        </div>
      ))}
      {!s.favoriteOnly && !archived && s.legacy.length > 0 && (
        <details className="nl-fold">
          <summary>旧动效记录 · {s.legacy.length} 版</summary>
          {s.legacy.map((v) => (
            <button
              key={v.id}
              className="nl-item"
              onClick={() => {
                s.choose(v.id);
                s.setPanel(s.review ? "" : "preview");
              }}
            >
              {number(v)}　{v.name}
            </button>
          ))}
        </details>
      )}
    </>
  );
}
export function Notes({ s }) {
  const [text, setText] = useState(""),
    [reply, write] = useState({});
  const [filter, scope] = useState("all");
  const rows = s.comments.filter(
    (c) =>
      filter === "all" ||
      (filter === "current" ? c.version === s.id : c.status === "待处理"),
  );
  const copy = async (input) => {
    try {
      await navigator.clipboard.writeText(input);
      s.tell("已复制");
    } catch {
      s.alert("未能复制，请检查浏览器权限");
    }
  };
  const print = (c) =>
    [
      number(s.get(c.version)) + " · " + c.target.label + " · " + c.status,
      c.author + "　" + c.text,
      ...c.replies.map((r) => r.author + "　" + r.text),
    ].join("\n");
  function download() {
    const url = URL.createObjectURL(
      new Blob([rows.map(print).join("\n\n")], {
        type: "text/plain;charset=utf-8",
      }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "UI-Lab-意见.txt";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 800);
  }
  return (
    <>
      <div className="nl-line">
        <input
          value={s.nickname}
          maxLength={14}
          aria-label="显示名称"
          onChange={(e) => s.rename(e.target.value)}
        />
        <button onClick={s.share}>
          <Share2 size={14} />
          复制评审链接
        </button>
      </div>
      <div className="nl-line">
        <span>
          {number(s.version)} · {s.target?.label || "未选位置"}
        </span>
        <button onClick={() => s.modeTo("comment")}>点选位置</button>
      </div>
      {s.target && (
        <>
          <textarea
            aria-label="新批注"
            placeholder="指出保留什么，想改什么…"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <button
            className="nl-black"
            disabled={s.busy || !text.trim() || s.version.legacy}
            onClick={() =>
              s.run(
                "comment",
                {
                  target: s.target,
                  version: s.id,
                  point: s.point,
                  text,
                  author: s.nickname,
                },
                () => {
                  setText("");
                  s.tell("批注已保存");
                },
              )
            }
          >
            保存批注
          </button>
        </>
      )}
      <div className="nl-line">
        <select
          aria-label="筛选批注"
          value={filter}
          onChange={(e) => scope(e.target.value)}
        >
          <option value="all">全部批注</option>
          <option value="current">当前版本</option>
          <option>待处理</option>
        </select>
        <button disabled={!rows.length} onClick={download}>
          <ArrowDownToLine size={14} />
          导出
        </button>
      </div>
      {rows
        .slice()
        .reverse()
        .map((c) => (
          <div key={c.id} className="nl-record">
            <div className="nl-line">
              {!s.review && (
                <input
                  type="checkbox"
                  aria-label={"提交批注 " + c.text}
                  checked={s.included.includes(c.id)}
                  onChange={(e) =>
                    s.include(
                      e.target.checked
                        ? [...s.included, c.id]
                        : s.included.filter((k) => k !== c.id),
                    )
                  }
                />
              )}
              <button
                className="nl-link"
                onClick={() => {
                  s.choose(c.version);
                  s.selectTarget(c.target, true, c.point);
                  s.post({ studio: "locate", selector: c.target.selector });
                }}
              >
                {number(s.get(c.version))} · {c.target.label}
              </button>
              <Icon
                label="复制批注"
                icon={Clipboard}
                onClick={() => copy(print(c))}
              />
            </div>
            <p>
              <b>{c.author}</b>　{c.text}
            </p>
            {c.replies.map((r, i) => (
              <p key={i}>
                <b>{r.author}</b>　{r.text}
              </p>
            ))}
            <div className="nl-line">
              <input
                aria-label="回复内容"
                value={reply[c.id] || ""}
                placeholder="回复…"
                onChange={(e) => write({ ...reply, [c.id]: e.target.value })}
              />
              <button
                onClick={() =>
                  s.run(
                    "reply",
                    { id: c.id, text: reply[c.id], author: s.nickname },
                    () => write({ ...reply, [c.id]: "" }),
                  )
                }
                disabled={!reply[c.id]?.trim() || s.busy}
              >
                回复
              </button>
            </div>
            <div className="nl-line">
              {!s.review && (
                <button onClick={() => s.run("resolve", { id: c.id })}>
                  {c.status === "待处理" ? "标为已处理" : "重新打开"}
                </button>
              )}
              {!s.review && s.target && (
                <button
                  onClick={() =>
                    s.run("reanchor", {
                      id: c.id,
                      target: s.target,
                      point: s.point,
                    })
                  }
                >
                  移到所选处
                </button>
              )}
            </div>
          </div>
        ))}
      {!s.review && (
        <div className="nl-sticky">
          <button
            className="nl-black"
            disabled={!s.included.length || !s.target}
            onClick={() => {
              s.from("codex");
              s.setPanel("draw");
            }}
          >
            带入 {s.included.length} 条意见
          </button>
          <small>切换版本保留批注。只在主动提交创作时发给 Codex。</small>
        </div>
      )}
    </>
  );
}
export function Apply({ s }) {
  const v = s.version;
  if (s.plan) {
    const undo = s.plan.record.type === "undo";
    return (
      <>
        <b>{undo ? "恢复源文件" : "写入 " + number(v) + " · " + v.name}</b>
        <p>{s.plan.record.route} · 请核对文件差异</p>
        {s.plan.checks.map((row) => (
          <small key={row.width + row.reducedMotion}>
            ✓ {row.width}px ·{" "}
            {row.reducedMotion === "reduce" ? "减弱动态" : "普通动态"} ·
            控件与溢出检查通过 · 复查 {row.checks} 处纯色文字
          </small>
        ))}
        <pre>{s.plan.patch}</pre>
        <div className="nl-line">
          <button onClick={() => s.approve(null)}>返回</button>
          <button
            className="nl-black"
            disabled={s.busy}
            onClick={() =>
              s.run(
                "commit",
                { token: s.plan.record.id, confirmed: true },
                (r, data) => {
                  s.approve(null);
                  s.note("");
                  s.tell(
                    undo
                      ? "已撤销，原文件已恢复"
                      : "已写入，重开原网页进行复查",
                  );
                  if (undo) s.choose(data.base);
                },
              )
            }
          >
            {s.busy ? "处理中…" : undo ? "确认撤销" : "确认写入"}
          </button>
        </div>
      </>
    );
  }
  return (
    <>
      <h3>
        {number(v)} · {v.name}
      </h3>
      <p>
        写入整份已预览组合。
        {s.project.kind === "sheet"
          ? "将更新已接入网页的样式文件。"
          : "将更新根布局并保存独立的交互模块。"}
        预览时的业务逻辑保持不变。
      </p>
      <small>{s.project.source}</small>
      <Lineage s={s} />
      {s.included.length > 0 &&
        !s.included.every((i) => v.comments?.some((c) => c.id === i)) && (
          <p>
            尚有勾选的意见没有进入这版。请先用 Codex 按批注创作，再复查候选。
          </p>
        )}
      <textarea
        aria-label="取舍理由"
        placeholder="这版为什么值得保留？"
        value={s.reason}
        onChange={(e) => s.note(e.target.value)}
      />
      <button
        className="nl-black"
        disabled={
          !!s.conflict ||
          !s.ready ||
          s.offRoute ||
          s.seen !== s.id ||
          s.id === "original" ||
          v.legacy ||
          s.busy ||
          s.status ||
          s.state.applied === s.id
        }
        onClick={() => s.run("prepare", { id: s.id, reason: s.reason })}
      >
        <FileDiff size={15} />
        {s.busy ? "正在检查两种窗口宽度…" : "查看源码差异"}
      </button>
      {s.state.applied && (
        <button
          onClick={() =>
            s.run("prepare", {
              id: s.state.applied,
              undo: true,
              reason: s.reason,
            })
          }
          disabled={s.busy || s.status}
        >
          <RotateCcw size={15} />
          撤销最近写入
        </button>
      )}
      {s.id !== "original" && !v.legacy && (
        <button
          onClick={() =>
            s.run("reject", { id: s.id, reason: s.reason }, () => {
              s.note("");
              s.tell("已记录舍弃理由");
            })
          }
        >
          记录舍弃理由
        </button>
      )}
      <details className="nl-fold">
        <summary>操作记录</summary>
        {s.state.decisions.slice(0, 10).map((d) => (
          <div key={d.time} className="nl-record">
            {d.action === "reject" ? "舍弃" : "留用"} · {number(s.get(d.id))}{" "}
            <small>{new Date(d.time).toLocaleString()}</small>
            <p>{d.reason}</p>
          </div>
        ))}
        {s.state.history.slice(0, 12).map((r) => (
          <div key={r.id} className="nl-record">
            {r.type === "apply" ? "写入" : "撤销"} ·{" "}
            {number(
              s.get(r.version) || s.legacy.find((v) => v.id === r.version),
            )}{" "}
            <small>{new Date(r.created).toLocaleString()}</small>
            <p>{r.reason}</p>
          </div>
        ))}
      </details>
    </>
  );
}
