import React, { useState } from "react";
import { ConfigProvider, Menu } from "antd";
const actions = ["概览", "查看版本", "添加备注"];
export default function HoverMenu({ independent = false }) {
  const [active, choose] = useState(actions[0]);
  return (
    <section className="fn-lab">
      <h3>稿件操作</h3>
      <ConfigProvider
        theme={{
          components: {
            Menu: {
              itemHoverBg: "#dcebdc",
              itemSelectedBg: independent ? "#dcebdc" : "#235d47",
              itemSelectedColor: independent ? "#283c33" : "white",
            },
          },
        }}
      >
        <Menu
          mode="vertical"
          selectedKeys={[active]}
          onClick={(e) => choose(e.key)}
          items={actions.map((key) => ({ key, label: key }))}
        />
      </ConfigProvider>
      <output>已激活：{active}</output>
    </section>
  );
}
