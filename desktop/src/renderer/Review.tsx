import {
  Check,
  Copy,
  FileCode2,
  FileDiff,
  History,
  LoaderCircle,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Square,
  Terminal,
} from "lucide-react";
import { useLab, badge } from "./ui";
import type { AuditSummary } from "../shared/contracts";

function Checks({ rows }: { rows: AuditSummary[] }) {
  return (
    <div className="check-list">
      {rows.map((row, index) => (
        <div key={index} className={row.issues.length ? "bad" : "ok"}>
          <div className="row">
            {row.issues.length ? "拦截" : <Check />}
            <strong>
              {row.width ? row.width + " · " : ""}
              {row.mode === "reduce" ? "减弱动态" : "普通动态"}
            </strong>
            <span className="grow" />
            <span>
              实测 {row.tested} · 待看 {row.unknown}
            </span>
          </div>
          {row.issues.map((item) => (
            <p key={item}>{item}</p>
          ))}
        </div>
      ))}
    </div>
  );
}
export function Diff() {
  const { state, send, lookup, open } = useLab();
  const review = state.review;
  const candidate = state.cards.find((card) => card.id === state.current);
  const undo = state.history.find((item) => item.canUndo);
  return (
    <div className="tab-body">
      <div className="scroll-pane">
        <section className="diff-title">
          <div className="row">
            <FileDiff />
            <strong>{candidate?.name ?? "原版"}</strong>
          </div>
          {!!state.pendingNotes && (
            <button
              className="pending-notes"
              onClick={() => send({ type: "notes", action: { op: "enter" } })}
            >
              逐条复查 · {state.pendingNotes} 条
            </button>
          )}
          {candidate && <p className="minor">{candidate.summary}</p>}
          {candidate?.versionId && (
            <button className="text-action" onClick={() => open("quality")}>
              独立看图评审
            </button>
          )}
          {candidate?.versionId &&
            state.versions.some(
              (v) => v.id === candidate.versionId && v.hasDecision,
            ) && (
              <button
                className="text-action"
                onClick={() => lookup("decision/" + candidate.versionId)}
              >
                决策记录
              </button>
            )}
          {!!state.reviewItems?.length && (
            <div className="work-proof">
              <b>
                本版复查 · {state.reviewItems.filter((p) => p.done).length}/
                {state.reviewItems.length}
              </b>
              {state.reviewItems.map((p) => (
                <details key={p.id}>
                  <summary>
                    #{p.no}　{p.purpose}　{p.at != null ? p.at + " ms　" : ""}
                    {p.done ? "已确认" : "待复查"}
                  </summary>
                  <small>{p.target}</small>
                  <p>{p.body}</p>
                  <p>{p.expect}</p>
                  <small>{p.action}</small>
                </details>
              ))}
            </div>
          )}
          {state.appliedCount > 0 && (
            <p className="minor">
              沿用已写回的 {state.appliedCount}{" "}
              轮改动。差异仅包含本轮变化，可逐轮撤销。
            </p>
          )}
          {candidate?.track === "source" &&
            candidate.stage === "ready" &&
            (!review ||
              review.candidate !== candidate.id ||
              review.stage === "blocked") && (
              <button
                className="solid"
                onClick={() => send({ type: "prepare" })}
              >
                冻结并审查差异
              </button>
            )}
          {(!candidate || candidate.track === "quick") && (
            <p className="quiet">选中一个源码候选后，可在这里审查文件差异。</p>
          )}
        </section>
        {review && review.candidate === candidate?.id && (
          <>
            <section>
              <div className="section-label">
                变更文件 · {review.files.length}
              </div>
              {review.files.map((file) => (
                <details className="file-diff" key={file.path} open>
                  <summary>
                    <FileCode2 />
                    <span>{file.path}</span>
                  </summary>
                  <pre>
                    {file.diff.split("\n").map((line, index) => (
                      <span
                        className={
                          line.startsWith("+")
                            ? "add"
                            : line.startsWith("-")
                              ? "remove"
                              : line.startsWith("@@")
                                ? "hunk"
                                : ""
                        }
                        key={index}
                      >
                        {line + "\n"}
                      </span>
                    ))}
                  </pre>
                  <p className="hash">
                    {file.before.slice(0, 10)}　→　{file.after.slice(0, 10)}
                  </p>
                </details>
              ))}
            </section>
            <section>
              <div className="row">
                <ShieldCheck />
                写回验收
              </div>
              <Checks rows={review.checks} />
              {review.error && <p className="bad">{review.error}</p>}
            </section>
          </>
        )}
        {candidate?.audit.length && !review ? (
          <section>
            <strong>预检</strong>
            <Checks rows={candidate.audit} />
          </section>
        ) : null}
        {undo && (
          <section>
            <div className="row">
              <History />
              最近写回
            </div>
            <p>{undo.name}</p>
            <button onClick={() => send({ type: "undo" })}>
              <RotateCcw />
              撤销最近写回
            </button>
          </section>
        )}
      </div>
      {review && review.candidate === candidate?.id && (
        <div className="draw-footer">
          {review.stage === "verified" ? (
            <button
              className="solid"
              disabled={
                !!state.pendingNotes || state.task?.status === "running"
              }
              onClick={() =>
                send({ type: "commit", id: review.id, confirmed: true })
              }
            >
              <Check />
              确认写回 {review.files.length} 个文件
            </button>
          ) : (
            <button
              className="solid"
              disabled={review.stage === "verifying"}
              onClick={() => send({ type: "verify" })}
            >
              {review.stage === "verifying" ? (
                <LoaderCircle className="spin" />
              ) : (
                <ShieldCheck />
              )}
              验证两种动效
            </button>
          )}
        </div>
      )}
    </div>
  );
}
export function Jobs() {
  const { state, send } = useLab();
  const task = state.task;
  const card = state.cards.find((item) => item.id === state.current);
  return (
    <div className="tab-body">
      <div className="scroll-pane">
        <section>
          <div className="row">
            <Terminal />
            <strong>本机 Codex</strong>
            <span className="grow" />
            <small>{state.connection.account}</small>
          </div>
          <p className="minor">
            {state.connection.message} · {state.connection.projects.length}{" "}
            个项目
          </p>
          <button onClick={() => send({ type: "reconnect" })}>
            <RefreshCw />
            重新连接
          </button>
        </section>
        {!task && (
          <p className="quiet">
            提交源码任务后，这里显示阶段、用量和会话记录。
          </p>
        )}
        {task && (
          <section>
            <div className="row">
              <strong>{task.phase}</strong>
              <span className="grow" />
              <span className="minor">
                {task.tokens.toLocaleString()} tokens
              </span>
            </div>
            <div className="job-log" aria-live="polite">
              {task.logs.map((log, index) => (
                <p key={index}>{log}</p>
              ))}
            </div>
            {task.status === "running" ? (
              <button onClick={() => send({ type: "cancel" })}>
                <Square />
                取消任务
              </button>
            ) : (
              task.retryable && (
                <button onClick={() => send({ type: "retry" })}>
                  <RefreshCw />
                  重试
                </button>
              )
            )}
          </section>
        )}
        {state.cards.map((entry, i) => (
          <section className="job-card" key={entry.id}>
            <div className="row">
              <span className="letter">{badge(i)}</span>
              <strong>{entry.name}</strong>
            </div>
            {entry.thread && <code>{entry.thread}</code>}
            <p className="minor">{entry.reason ?? entry.summary}</p>
            {entry.stage === "ready" && (
              <button onClick={() => send({ type: "select", id: entry.id })}>
                查看这版
              </button>
            )}
          </section>
        ))}
        {card?.manifest && (
          <section className="handoff">
            <strong>在其他会话继续</strong>
            <button onClick={() => send({ type: "copy", kind: "manifest" })}>
              <Copy />
              复制清单路径
            </button>
            <button onClick={() => send({ type: "copy", kind: "tree" })}>
              <Copy />
              复制工作树路径
            </button>
            <button onClick={() => send({ type: "copy", kind: "handoff" })}>
              <Copy />
              交接给 Codex / Orca
            </button>
            <p className="minor">
              复制交接信息会保留该工作树，以便关闭应用后继续编辑。
            </p>
          </section>
        )}
      </div>
    </div>
  );
}
