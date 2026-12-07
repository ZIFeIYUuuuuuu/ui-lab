import React, { useState } from "react";
import { TagsInput } from "@mantine/core";
import DemoTheme from "../../../shared/DemoTheme.jsx";
import "./styles.css";

export default function MetadataTags({ avoid = false }) {
  const [tags, setTags] = useState(["编辑", "装订"]);
  return (
    <DemoTheme>
      <section className="fn-lab">
        <TagsInput
          label="读者需要哪些上下文？"
          value={tags}
          onChange={setTags}
          placeholder="输入标签并按回车"
        />
        <dl>
          {(avoid
            ? ["项目：编辑室", "名称：夏刊", "期数：03", ...tags]
            : ["夏刊 · 03", ...tags]
          ).map((s, i) => (
            <dd key={i}>{s}</dd>
          ))}
        </dl>
      </section>
    </DemoTheme>
  );
}
