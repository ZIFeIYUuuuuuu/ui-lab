import React, { useState } from "react";
import {
  SearchField,
  Label,
  Group,
  Input,
  Button,
} from "react-aria-components";
import "./styles.css";

export default function InsetSearch({ avoid = false }) {
  const [query, set] = useState(""),
    [disabled, lock] = useState(false);
  return (
    <section className="fn-lab">
      <label>
        <input
          type="checkbox"
          checked={disabled}
          onChange={(e) => lock(e.target.checked)}
        />
        锁定查询
      </label>
      <SearchField isDisabled={disabled} value={query} onChange={set}>
        <Label>送样编码</Label>
        <Group
          style={{
            boxShadow: avoid ? "none" : "inset 0 2px 4px #273d3240",
            padding: 6,
          }}
        >
          <Input />
          <Button>清空</Button>
        </Group>
      </SearchField>
      <output>{disabled ? "禁用" : query || "可输入"}</output>
    </section>
  );
}
