import React, { useRef, useState } from "react";
import { Carousel } from "antd";
export default function EditableIssue({ avoid = false }) {
  const api = useRef(null),
    [current, at] = useState(0),
    [pages, edit] = useState(["封面", "正文", "封底"]);
  return (
    <section className="fn-lab">
      <div className="fn-row">
        {pages.map((_, i) => (
          <button key={i} onClick={() => api.current.goTo(i)}>
            第 {i + 1} 页
          </button>
        ))}
      </div>
      <Carousel
        ref={api}
        infinite={false}
        dots={false}
        speed={450}
        waitForAnimate={avoid}
        afterChange={at}
      >
        {pages.map((text, i) => (
          <article key={i} style={{ padding: 16 }}>
            <label>
              文稿页 {i + 1}
              <textarea
                aria-label={"第 " + (i + 1) + " 页稿件"}
                value={text}
                onChange={(e) =>
                  edit((p) => p.map((v, j) => (j === i ? e.target.value : v)))
                }
              />
            </label>
          </article>
        ))}
      </Carousel>
      <output>
        第 {current + 1} 页 · {pages[current]}
      </output>
    </section>
  );
}
