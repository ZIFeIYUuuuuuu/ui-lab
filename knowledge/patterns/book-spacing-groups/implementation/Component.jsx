import React, { useState } from "react";
import { Tree, TreeItem, TreeItemContent, Button } from "react-aria-components";
import "./styles.css";

export default function SettingsTree({ avoid = false }) {
  const [selected, set] = useState(new Set());
  return (
    <section className="fn-lab">
      <Tree
        aria-label="设置分组"
        selectionMode="multiple"
        selectedKeys={selected}
        onSelectionChange={set}
      >
        {[
          ["通知", ["送达", "校样"]],
          ["导出", ["PDF", "SVG"]],
        ].map(([g, items]) => (
          <TreeItem id={g} key={g} textValue={g}>
            <TreeItemContent>
              <Button slot="chevron">展开 {g}</Button>
            </TreeItemContent>
            {items.map((s) => (
              <TreeItem id={s} key={s} textValue={s}>
                <TreeItemContent>
                  <span style={{ marginLeft: avoid ? 0 : 18 }}>{s}</span>
                </TreeItemContent>
              </TreeItem>
            ))}
          </TreeItem>
        ))}
      </Tree>
      <output>{[...selected].join("、")}</output>
    </section>
  );
}
