import React from "react";
import { Collapse, ConfigProvider } from "antd";
export default function SettingsPanels({ confused = false }) {
  const groups = [
    ["联系设置", "收件人", "印务编辑部"],
    ["装订设置", "装订批号", "PRESS-08"],
  ];
  return (
    <section className="fn-lab">
      <h3>送印设置</h3>
      {groups.map(([header, label, value], i) => (
        <ConfigProvider
          key={header}
          theme={{ token: { motion: !(confused && i === 1) } }}
        >
          <Collapse
            items={[
              {
                key: header,
                label: header,
                children: (
                  <label>
                    {label}
                    <input defaultValue={value} />
                  </label>
                ),
              },
            ]}
          />
        </ConfigProvider>
      ))}
    </section>
  );
}
