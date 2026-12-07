import React, { useState } from "react";
import { ConfigProvider, Segmented, Tree } from "antd";
import "./styles.css";

const workOrders = [
  {
    key: "cover",
    title: "封面色样",
    children: [
      { key: "exposure", title: "自然光下检查色差", isLeaf: true },
      { key: "proof", title: "签字核准送印", isLeaf: true },
    ],
  },
  {
    key: "type",
    title: "正文排版",
    children: [{ key: "breaks", title: "检查分页与孤行", isLeaf: true }],
  },
  {
    key: "spine",
    title: "书脊压纹",
    children: [{ key: "press", title: "核对压线位置", isLeaf: true }],
  },
];
export default function WorkOrderFolders({ avoid = false }) {
  const [density, setDensity] = useState("宽松"),
    [expanded, setExpanded] = useState([]);
  const inset = (
    avoid ? { 宽松: 9, 适中: 4, 紧凑: 1 } : { 宽松: 18, 适中: 11, 紧凑: 6 }
  )[density];
  return (
    <section className="fn-lab">
      <Segmented
        aria-label="工单留白"
        options={["宽松", "适中", "紧凑"]}
        onChange={setDensity}
        value={density}
      />
      <ConfigProvider
        theme={{
          components: { Tree: { titleHeight: 18 + 2 * inset, indentSize: 24 } },
        }}
      >
        <Tree.DirectoryTree
          aria-label="印刷工单目录"
          treeData={workOrders}
          expandedKeys={expanded}
          onExpand={setExpanded}
          expandAction="click"
          blockNode
        />
      </ConfigProvider>
      <output>
        内边距 {inset}px · 已展开 {expanded.length} 份工单
      </output>
    </section>
  );
}
