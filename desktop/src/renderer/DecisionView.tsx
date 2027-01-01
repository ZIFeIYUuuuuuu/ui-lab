import { MeaningView } from "./ScanPanel";
import { useState } from "react";
import { useLab } from "./ui";
import type { Assessment, DecisionRecord } from "../shared/knowledge";
export type Visit = (id: string) => void;
export function Basis({
  review,
  visit,
  history = false,
}: {
  review: Assessment;
  visit: Visit;
  history?: boolean;
}) {
  const { catalog, methods, state, send } = useLab();
  const label = (id: string) =>
    id === "original"
      ? "保留原版"
      : (methods.find((m) => m.id === id)?.title ??
        catalog.find((c) => c.id === id)?.name ??
        id);
  const rows = (items: Assessment["recommended"]) =>
    items.map((row) => (
      <button
        key={row.id}
        data-option={row.id}
        className="kb-option"
        onClick={() =>
          row.id === "original"
            ? state.current !== "original" &&
              send({ type: "select", id: "original" })
            : visit(row.id)
        }
        disabled={row.id === "original" && state.current === "original"}
      >
        <b>{label(row.id)}</b>
        <span>{row.why}</span>
      </button>
    ));
  return (
    <>
      {review.analysis && (
        <MeaningView
          key={review.analysis.meaning.scanKey}
          analysis={review.analysis}
          visit={visit}
          history={history}
        />
      )}
      <div className="kb-facts">
        {review.facts
          .filter((v) => !review.analysis?.meaning.evidence.includes(v))
          .map((t) => (
            <p key={t}>{t}</p>
          ))}
      </div>
      <h3>可以考虑</h3>
      {rows(review.recommended)}
      <details>
        <summary>排除项与理由 · {review.excluded.length}</summary>
        {rows(review.excluded)}
      </details>
      <h3>验收动作</h3>
      <ul>
        {review.checks.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
      <h3>仍需确认</h3>
      {review.unknown.map((t) => (
        <p key={t}>{t}</p>
      ))}
    </>
  );
}
export function RecordView({
  row,
  visit,
  onSaved,
}: {
  row: DecisionRecord;
  visit: Visit;
  onSaved: (row: DecisionRecord) => void;
}) {
  const { methods, catalog, open } = useLab();
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const update = async (judgement: "采纳" | "退回" | "保留原版") => {
    try {
      const revised = await window.workbench.research({
        op: "reason",
        id: row.id,
        reason,
        judgement,
      });
      setReason("");
      setError("");
      onSaved(revised);
    } catch (e) {
      setError(String(e));
    }
  };
  const d = row.decision;
  return (
    <>
      <small>设计决策记录　/　{row.status}</small>
      <h2>{row.title}</h2>
      <p>
        {d.trigger} · {d.goal}
      </p>
      <h3>实施与复核</h3>
      {row.events.map((e, i) => (
        <div className="kb-event" key={i}>
          <b>{e.label}</b>
          <time>{new Date(e.date).toLocaleString()}</time>
          <p>{e.detail}</p>
        </div>
      ))}
      <details>
        <summary>记录我的取舍</summary>
        <p>
          取舍会同步到本机项目经验，可在设计台停用。实际写回或撤销仍需单独确认。
        </p>
        <textarea
          aria-label="决策理由"
          value={reason}
          placeholder="为什么采纳、退回或保留原版？"
          maxLength={500}
          onChange={(e) => setReason(e.target.value)}
        />
        <div className="kb-actions">
          {(["采纳", "退回", "保留原版"] as const).map((v) => (
            <button
              key={v}
              disabled={reason.trim().length < 2}
              onClick={() => void update(v)}
            >
              {v}
            </button>
          ))}
        </div>
        {error && <p role="alert">{error}</p>}
      </details>
      <h3>使用的设计依据</h3>
      <div className="kb-chips">
        {[...new Set([...d.chosen, ...d.rules])].map((id) => (
          <button key={id} onClick={() => visit(id)}>
            {methods.find((m) => m.id === id)?.title ??
              catalog.find((c) => c.id === id)?.name ??
              id}
          </button>
        ))}
      </div>
      {[...d.resources, ...d.permissions, ...d.skillRuns].map((v) => (
        <p key={v}>{v}</p>
      ))}
      {d.guide && (
        <details>
          <summary>Skill 版本与依赖</summary>
          <small>{d.guide.hash}</small>
          {d.guide.files.map((f) => (
            <p key={f}>{f}</p>
          ))}
        </details>
      )}
      <Basis review={d} visit={visit} history />
      <small>
        DDR · {row.id}
        <br />
        依据摘要 · {d.hash}
      </small>
      <div className="kb-actions">
        <button onClick={() => open("versions")}>版本树</button>
        <button onClick={() => open("diff")}>返回差异</button>
      </div>
    </>
  );
}
