import { useEffect, useRef, useState } from "react";
import {
  MessageCircle,
  SquareDashed,
  MoveUpRight,
  Pause,
  Play,
  Camera,
  Eye,
  EyeOff,
  Link2,
  X,
  Copy,
  Download,
  LocateFixed,
  ArrowRight,
  Check,
  Send,
  Undo2,
} from "lucide-react";
import { type NotesAction, type Post, revisionOf } from "../shared/notes";
import { useLab, IconButton } from "./ui";
import "./comments.css";
function useReview() {
  const { state, send } = useLab();
  return {
    room: state.board!,
    act: (action: NotesAction) => send({ type: "notes", action }),
  };
}
export function ReviewTools() {
  const { room, act } = useReview();
  return (
    <div className="review-tools">
      <div className="row">
        <span className="review-dot" />
        {room.paused ? "已定格" : "网页走查"}
      </div>
      <div className="row">
        {(
          [
            ["point", MessageCircle, "点评论"],
            ["box", SquareDashed, "框选标注"],
            ["arrow", MoveUpRight, "箭头标注"],
          ] as const
        ).map(([tool, icon, label]) => (
          <IconButton
            key={tool}
            label={label}
            icon={icon}
            pressed={room.tool === tool}
            onClick={() => act({ op: "tool", tool })}
          />
        ))}
      </div>
      <div className="row">
        <IconButton
          label={room.hidden ? "显示评论" : "隐藏评论"}
          icon={room.hidden ? EyeOff : Eye}
          onClick={() => act({ op: "hide" })}
        />
        <IconButton
          label="保存脱敏截图"
          icon={Camera}
          onClick={() => act({ op: "saveImage" })}
        />
        <button className="pause" onClick={() => act({ op: "pause" })}>
          {room.paused ? <Play /> : <Pause />}
          {room.paused ? "继续预览" : "暂停画面"}
        </button>
      </div>
    </div>
  );
}
function Thread({
  post: p,
  readOnly = false,
}: {
  post: Post;
  readOnly?: boolean;
}) {
  const { room, act } = useReview();
  const [reply, setReply] = useState("");
  const focused = room.active === p.id;
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (focused) ref.current?.scrollIntoView({ block: "nearest" });
  }, [focused]);
  const completed = p.status === "已解决",
    batch = room.batch?.includes(p.id);
  return (
    <article
      ref={ref}
      className="discussion"
      data-focus={focused}
      data-id={p.id}
    >
      <div className="row">
        <span className="ordinal">#{p.no}</span>
        <strong>{p.author}</strong>
        <small>
          {new Date(p.at).toLocaleTimeString("zh-CN", {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </small>
        <span className="grow" />
        <small className="status" data-state={p.status}>
          {p.status}
        </small>
      </div>
      <p>{p.text}</p>
      {p.evidence && (
        <div className="frame-link">
          录制 · 第 {p.evidence.index + 1} 帧 · {p.evidence.at} ms · 画面变化{" "}
          {p.evidence.change}%
        </div>
      )}
      {p.verifiedAction && <small>{p.verifiedAction}</small>}
      {!readOnly && !completed && (
        <div className="row note-purpose">
          <select
            aria-label={"修改类型 " + p.no}
            value={p.purpose ?? "样式"}
            onChange={(e) =>
              act({
                op: "purpose",
                id: p.id,
                purpose: e.target.value as "样式" | "结构" | "交互",
                expect: p.expect ?? "",
              })
            }
          >
            <option>样式</option>
            <option>交互</option>
            <option>结构</option>
          </select>
          <input
            aria-label={"验收动作 " + p.no}
            key={p.id}
            className="grow"
            defaultValue={p.expect}
            placeholder="验收动作或期望结果"
            maxLength={240}
            onBlur={(e) => {
              if (e.target.value.trim() !== (p.expect ?? ""))
                act({
                  op: "purpose",
                  id: p.id,
                  purpose: p.purpose ?? "样式",
                  expect: e.target.value,
                });
            }}
          />
        </div>
      )}
      {batch && p.purpose === "交互" && !completed && (
        <small>退出评论后实际操作，再回来确认。需修改时可重新提交。</small>
      )}
      <button
        className="at"
        title={p.label}
        disabled={readOnly}
        aria-label={"定位评论 " + p.no}
        onClick={() => act({ op: "focus", id: p.id })}
      >
        <LocateFixed />
        <code className="truncate">{p.label}</code>
      </button>
      {room.missing.includes(p.id) && !readOnly && (
        <small className="bad">当前画面未找到目标，尝试定位或重新指认。</small>
      )}
      {p.replies.map((r, i) => (
        <p className="answer" key={i}>
          <b>{r.author}</b>　{r.text}
        </p>
      ))}
      {p.outcome && <div className="proposal">Codex · {p.outcome}</div>}
      {p.shot && (
        <details>
          <summary>{p.origin ? "修改前截图" : "现场截图"}</summary>
          <img src={p.shot} alt="评论目标附近的脱敏截图" />
          {!readOnly && (
            <button onClick={() => act({ op: "crop", id: p.id })}>
              保存局部截图
            </button>
          )}
        </details>
      )}
      {!readOnly && (
        <>
          <form
            className="row"
            onSubmit={(e) => {
              e.preventDefault();
              if (reply.trim()) {
                act({ op: "reply", id: p.id, text: reply });
                setReply("");
              }
            }}
          >
            <input
              value={reply}
              placeholder="回复…"
              maxLength={800}
              aria-label={"回复评论 " + p.no}
              onChange={(e) => setReply(e.target.value)}
            />
            <IconButton
              icon={Send}
              type="submit"
              label={"发送回复 " + p.no}
              disabled={!reply.trim()}
            />
          </form>
          <div className="row controls">
            {!completed && (
              <label>
                <input
                  type="checkbox"
                  aria-label={"选择评论 " + p.no}
                  checked={room.selected.includes(p.id)}
                  onChange={() => act({ op: "select", id: p.id })}
                />
                提交
              </label>
            )}
            <span className="grow" />
            <IconButton
              label={"复制评论 " + p.no}
              icon={Copy}
              onClick={() => act({ op: "copy", id: p.id })}
            />
            {!batch && (
              <button onClick={() => act({ op: "move", id: p.id })}>
                重新指认
              </button>
            )}
            {batch && !completed && (
              <button onClick={() => act({ op: "reject", id: p.id })}>
                需修改
              </button>
            )}
            <button
              className="note-resolve"
              onClick={() => act({ op: batch ? "check" : "resolve", id: p.id })}
            >
              {completed ? <Undo2 /> : <Check />}
              {completed ? "重开" : batch ? "确认通过" : "解决"}
            </button>
          </div>
        </>
      )}
    </article>
  );
}
export function Comments() {
  const { state, open } = useLab();
  const { room, act } = useReview();
  const [filter, update] = useState("全部");
  const [confirmation, confirm] = useState("");
  const [invite, inviteMode] = useState(false);
  const selected = room.posts.filter((p) => room.selected.includes(p.id));
  const rows = room.archive?.posts ?? room.posts;
  const choices = ["全部", "待处理", "待复查", "已解决"];
  const pending = state.pendingNotes ?? 0;
  return (
    <aside className="inspector notes" aria-label="评论与走查">
      <div className="note-head row">
        <MessageCircle />
        <strong>评论与走查</strong>
        <span className="count">{room.posts.length}</span>
        <span className="grow" />
        <IconButton
          label="导出走查报告"
          icon={Download}
          onClick={() => act({ op: "export" })}
        />
        <IconButton
          label="退出评论"
          icon={X}
          onClick={() => act({ op: "leave" })}
        />
      </div>
      <div className="note-body">
        <div className="note-top">
          <div className="row">
            <select
              aria-label="走查版本"
              value={room.archive?.key ?? room.key}
              onChange={(e) => act({ op: "archive", key: e.target.value })}
            >
              <option value={room.key}>{room.version} · 当前版</option>
              {room.history.map((h) => (
                <option key={h.key} value={h.key}>
                  {h.name} · {h.key.slice(0, 6)} · {h.count} 条
                </option>
              ))}
            </select>
            <button className="invite" onClick={() => inviteMode(!invite)}>
              <Link2 />
              {room.sharing ? "管理邀请" : "邀请协作"}
            </button>
          </div>
          {invite && (
            <div className="share-info">
              <p>
                仅本机浏览器可访问。持链接者可看本版评论与脱敏定格画面、留言和回复。画面仍可能含敏感内容，请先检查。两小时后、退出或继续预览时失效。
              </p>
              <div className="row">
                {room.sharing ? (
                  <>
                    <button onClick={() => act({ op: "copyInvite" })}>
                      重新复制链接
                    </button>
                    <button
                      className="bad"
                      onClick={() => act({ op: "revoke" })}
                    >
                      撤销邀请
                    </button>
                  </>
                ) : (
                  <button
                    className="solid"
                    onClick={() => act({ op: "invite" })}
                  >
                    定格并复制评审链接
                  </button>
                )}
              </div>
            </div>
          )}
          {room.sharing && (
            <div className="member-list" aria-live="polite">
              {room.members.length} 人在线{" "}
              {room.members.map((m) => (
                <span key={m.id} style={{ color: m.color }}>
                  {m.name}
                </span>
              ))}
            </div>
          )}
          {room.move ? (
            <button
              className="move-note"
              onClick={() => act({ op: "cancelMove" })}
            >
              点击新位置 · 取消重新指认
            </button>
          ) : room.archive ? (
            <p className="minor">历史记录仅供查阅，画布仍显示当前版。</p>
          ) : (
            <p className="minor">
              {room.paused
                ? "已定格。继续预览会结束本次共享。"
                : "在网页上点击或拖动标注。退出评论可操作网页。"}
            </p>
          )}
          <div className="row filters">
            {choices.map((t) => (
              <button
                key={t}
                aria-pressed={t === filter}
                onClick={() => update(t)}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
        <div className="scroll-pane discussion-list">
          {!rows.some((p) => filter === "全部" || p.status === filter) && (
            <div className="nothing">
              <MessageCircle />
              <b>{rows.length ? "此状态下没有评论" : "点一下需要改进的地方"}</b>
              <p>也可以选用框选和箭头，标出要调整的区域。</p>
            </div>
          )}
          {rows
            .filter((p) => filter === "全部" || p.status === filter)
            .map((p) => (
              <Thread key={p.id} post={p} readOnly={!!room.archive} />
            ))}
        </div>
        <div className="draw-footer">
          {confirmation && (
            <div className="batch-confirm">
              <strong>确认交给本机 Codex</strong>
              <p>
                发送所选意见、回复、帧数据与规则。交互和结构还会发送定位的
                JSX/TSX 源码。图片留在本机，审查验证后才可写回。
              </p>
              {selected.map((p) => (
                <div key={p.id} className="truncate">
                  #{p.no}　{p.purpose ?? "样式"} · {p.text}
                </div>
              ))}
            </div>
          )}
          {room.archive ? (
            <button onClick={() => act({ op: "back" })}>返回当前版</button>
          ) : room.batch &&
            !pending &&
            !selected.length &&
            state.current !== "original" ? (
            <button
              className="solid"
              onClick={() => {
                act({ op: "leave" });
                open("diff");
                if (!state.review)
                  void window.workbench.send({ type: "prepare" });
              }}
            >
              全部已复查 · 审查差异
              <ArrowRight />
            </button>
          ) : confirmation ? (
            <div className="row">
              <button onClick={() => confirm("")}>取消</button>
              <button
                className="solid grow"
                disabled={
                  !selected.length || revisionOf(selected) !== confirmation
                }
                onClick={() => {
                  act({
                    op: "batch",
                    ids: selected.map((p) => p.id),
                    revision: confirmation,
                  });
                  confirm("");
                }}
              >
                确认生成候选
              </button>
            </div>
          ) : (
            <button
              className="solid"
              disabled={
                !selected.length ||
                state.connection.phase !== "online" ||
                state.cards.find((c) => c.id === state.current)?.track ===
                  "quick"
              }
              onClick={() => confirm(revisionOf(selected))}
            >
              交给 Codex 修改 · {selected.length} 条 <ArrowRight />
            </button>
          )}
          <small>
            {state.cards.find((c) => c.id === state.current)?.track === "quick"
              ? "快速预览可评论，批量修改需切换至源码版"
              : state.connection.phase !== "online"
                ? "Codex 未连接，仍可走查和回复"
                : pending
                  ? "还有 " + pending + " 条待复查，确认后才可写回"
                  : confirmation && confirmation !== revisionOf(selected)
                    ? "意见已更新，请取消并重新确认"
                    : "仅提交本版所选意见 · 最多 12 条 / 6 个部件"}
          </small>
        </div>
      </div>
    </aside>
  );
}
