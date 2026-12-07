import React, { useState } from "react";
import { Drawer } from "antd";
import "./styles.css";

export default function ArchiveFilterSheet({ avoid = false }) {
  const [open, setOpen] = useState(false),
    [applied, setApplied] = useState([]),
    [draft, setDraft] = useState([]);
  const filters = ["已校对", "有封面", "待交付"],
    files = [
      ["书封", filters],
      ["内页", ["待交付"]],
      ["扉页", ["已校对"]],
    ];
  return (
    <section className="fn-lab">
      <button
        onClick={() => {
          setDraft(applied);
          setOpen(true);
        }}
      >
        筛选档案
      </button>
      <output>
        {files
          .filter(([, tags]) => applied.every((f) => tags.includes(f)))
          .map(([n]) => n)
          .join("、") || "没有匹配档案"}
      </output>
      <Drawer
        title="筛选档案"
        placement="right"
        open={open}
        onClose={() => setOpen(false)}
        size={320}
      >
        {filters.map((f) => (
          <label key={f} style={{ display: "block" }}>
            <input
              type="checkbox"
              checked={draft.includes(f)}
              onChange={() => {
                const next = draft.includes(f)
                  ? draft.filter((x) => x !== f)
                  : [...draft, f];
                setDraft(next);
                if (avoid) setApplied(next);
              }}
            />
            {f}
          </label>
        ))}
        <button onClick={() => setOpen(false)}>取消</button>
        <button
          onClick={() => {
            setApplied(draft);
            setOpen(false);
          }}
        >
          应用筛选
        </button>
      </Drawer>
    </section>
  );
}
