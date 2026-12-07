import React, { useState } from "react";
import {
  ComboboxProvider,
  Combobox,
  ComboboxPopover,
  ComboboxItem,
} from "@ariakit/react";
import "./styles.css";

export default function RecoverySearch({ avoid = false }) {
  const [query, set] = useState("");
  const [records, add] = useState([]);
  const matches = records.filter((s) => s.includes(query));
  return (
    <section className="fn-lab">
      <ComboboxProvider value={query} setValue={set}>
        <Combobox aria-label="搜索校样" />
        <ComboboxPopover>
          {matches.map((s) => (
            <ComboboxItem key={s} value={s} />
          ))}
        </ComboboxPopover>
      </ComboboxProvider>
      {!matches.length && (
        <p>
          {avoid ? "空" : records.length ? "没有匹配校样" : "先登记第一份校样"}
        </p>
      )}
      {records.length && query ? (
        <button onClick={() => set("")}>清除筛选</button>
      ) : null}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const v = new FormData(e.currentTarget).get("name").trim();
          if (v && !records.includes(v)) add([...records, v]);
        }}
      >
        <input name="name" required aria-label="校样名称" />
        <button>登记</button>
      </form>
      <output>{matches.join("、")}</output>
    </section>
  );
}
