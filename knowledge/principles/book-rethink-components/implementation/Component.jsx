import React, { useState } from "react";
import { TagGroup, TagList, Tag, Button, Label } from "react-aria-components";
import "./styles.css";

export default function ConditionSentence({ avoid = false }) {
  const all = ["薄册", "可平摊", "精装"];
  const [tags, set] = useState(all);
  return (
    <section className="fn-lab">
      <TagGroup onRemove={(keys) => set((v) => v.filter((s) => !keys.has(s)))}>
        <Label>{avoid ? "筛选" : "需要的装订工艺"}</Label>
        <TagList>
          {tags.map((t) => (
            <Tag key={t} id={t} textValue={t}>
              {t}
              <Button slot="remove" aria-label={"移除" + t}>
                ×
              </Button>
            </Tag>
          ))}
        </TagList>
      </TagGroup>
      <button onClick={() => set(all)}>恢复条件</button>
      <output>
        {all
          .filter((s) => tags.includes(s))
          .map((s) => ({ 薄册: "骑马钉", 可平摊: "线装", 精装: "硬壳" })[s])
          .join("、") || "无筛选条件"}
      </output>
    </section>
  );
}
