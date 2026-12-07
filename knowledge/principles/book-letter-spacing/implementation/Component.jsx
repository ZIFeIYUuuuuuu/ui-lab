import React, { useState } from "react";
import {
  Listbox,
  ListboxButton,
  ListboxOptions,
  ListboxOption,
} from "@headlessui/react";
import "./styles.css";

export default function TrackingSpecimen({ avoid = false }) {
  const [context, set] = useState("英文缩写");
  const lines = {
    英文缩写: "PRESS NOTES",
    中文标题: "工作室印刷记录",
    英文正文: "Reading a full paragraph reveals spacing.",
  };
  return (
    <section className="fn-lab">
      <Listbox value={context} onChange={set}>
        <ListboxButton>{context} ▾</ListboxButton>
        <ListboxOptions>
          {Object.keys(lines).map((s) => (
            <ListboxOption key={s} value={s}>
              {s}
            </ListboxOption>
          ))}
        </ListboxOptions>
      </Listbox>
      <p
        style={{
          letterSpacing: avoid || context === "英文缩写" ? ".14em" : "normal",
        }}
      >
        {lines[context]}
      </p>
    </section>
  );
}
