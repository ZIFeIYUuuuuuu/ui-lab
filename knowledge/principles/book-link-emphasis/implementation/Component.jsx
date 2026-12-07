import React, { useId, useRef, useState } from "react";
import { Anchor, Typography } from "antd";
import "./styles.css";
export default function ProofFootnotes({ avoid = false }) {
  const ref = useRef(null),
    base = "proof-" + useId().replace(/[^a-z0-9_-]/gi, "");
  const ids = { body: base + "-body", note: base + "-note" };
  const [place, setPlace] = useState("正文");
  return (
    <section className="fn-lab">
      <Anchor
        affix={false}
        direction="horizontal"
        getContainer={() => ref.current}
        items={[
          { key: "body", href: "#" + ids.body, title: "引用段落" },
          { key: "note", href: "#" + ids.note, title: "校样注记" },
        ]}
        onClick={(event, link) => {
          event.preventDefault();
          setPlace(link.title);
        }}
      />
      <article
        ref={ref}
        style={{
          height: 145,
          overflow: "auto",
          scrollBehavior: "auto",
          borderBlock: "1px solid #d9e0dc",
          padding: "0 10px",
        }}
      >
        <section id={ids.body} style={{ minHeight: 155 }}>
          <h3>付印说明</h3>
          <p>
            交付前请查阅{" "}
            <Typography.Link
              underline={!avoid}
              style={avoid ? { color: "inherit" } : undefined}
              href={"#" + ids.note}
              onClick={(event) => {
                event.preventDefault();
                document
                  .getElementById(ids.note)
                  ?.scrollIntoView({ block: "nearest" });
                setPlace("校样注记");
              }}
            >
              校样注记
            </Typography.Link>
            ，并核对工艺。
          </p>
        </section>
        <section id={ids.note} style={{ minHeight: 145 }}>
          <h3>校样注记</h3>
          <p>封面修改需编辑确认。请从上方目录返回引用段落。</p>
        </section>
      </article>
      <output>当前阅读 · {place}</output>
    </section>
  );
}
