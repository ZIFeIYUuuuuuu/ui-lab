import React, { useState, useRef, useEffect } from "react";
import { Layout, Input } from "antd";

import "./styles.css";

export default function ResponsiveWidthStation({ avoid = false }) {
  const [open, set] = useState(true);
  const [width, resize] = useState(360),
    [metrics, measure] = useState([0, 0]);
  const stage = useRef(null);
  useEffect(() => {
    const n = stage.current;
    function read() {
      measure([n.clientWidth, n.scrollWidth]);
    }
    const o = new ResizeObserver(read);
    o.observe(n);
    read();
    return () => o.disconnect();
  }, [width, open]);
  return (
    <section className="fn-lab"><label>工作区宽度
      <input type="range" min="185" max="500" value={width} onChange={e=>resize(+e.target.value)}/>
    </label><Layout style={{width,maxWidth:"100%",minHeight:138}}>
      <Layout.Sider width={82} collapsedWidth={32} collapsible collapsed={!open} onCollapse={v=>set(!v)}
        trigger={<button type="button" style={{padding:0}}>开合导航</button>}
        style={{overflow:"hidden"}}><div style={{color:"white",padding:8}}>{open?"收件清单":"收"}</div></Layout.Sider>
      <Layout.Content ref={stage} style={{minWidth:0,overflow:"auto",padding:"12px 4px"}}>
        <label>收件人<Input defaultValue="印刷工作室 · 负责人" style={{width:avoid?380:"100%"}}/></label>
      </Layout.Content></Layout>
      <output>可用 {metrics[0]}px · 溢出 {metrics[1]-metrics[0]}px</output>
    </section>
  );
}
