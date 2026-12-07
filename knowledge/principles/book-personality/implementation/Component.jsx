import React, { useState } from "react";
import { Card } from "antd";
import "./styles.css";

export default function HouseStyleCard({ avoid = false }) {
  const [edition, setEdition] = useState("studio");
  const studio = edition === "studio";
  return (
    <Card
      title="校样工作室"
      tabList={[
        { key: "studio", label: "编辑室" },
        { key: "press", label: "制版间" },
      ]}
      activeTabKey={edition}
      onTabChange={setEdition}
      style={{
        maxWidth: 400,
        background: studio ? "#f3e8d7" : "#e8eff2",
        borderRadius: studio ? 18 : 3,
      }}
    >
      <h3
        style={{ fontFamily: studio && !avoid ? "Georgia,serif" : "system-ui" }}
      >
        {studio ? "给下一版的题记" : "印次确认"}
      </h3>
      <p>{studio && !avoid ? "来看看这期校样。" : "核对归档记录后提交。"}</p>
    </Card>
  );
}
