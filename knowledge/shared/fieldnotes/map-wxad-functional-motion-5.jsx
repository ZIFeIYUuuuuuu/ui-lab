import React, { useState } from "react";
export default function Specimen({ avoid = false }) {
  const [voted, setVoted] = useState(false);
  const toggle = () => setVoted((v) => !v);
  return (
    <>
      <button
        className="fn-vote"
        aria-pressed={voted}
        onPointerDown={() => {
          if (avoid) toggle();
        }}
        onClick={(e) => {
          if (!avoid || e.detail === 0) toggle();
        }}
      >
        赞同 · {voted ? 1 : 0}
      </button>
      {voted && (
        <span
          aria-hidden="true"
          style={{ display: "inline-block", animation: "fn-enter 240ms both" }}
        >
          {" "}
          ✦
        </span>
      )}
      <output>{voted ? "已计入本次投票" : "尚未投票"}</output>
    </>
  );
}
