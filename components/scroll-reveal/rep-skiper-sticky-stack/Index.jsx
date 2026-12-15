import React, { useState } from "react";
import "./style.css";
export default function Stack() {
  const ref = React.useRef(null);
  const [step, set] = useState(0);
  const titles = ["Mist country", "The shoreline", "Sea of sand", "After dark"];
  const stride = (el) => (el.scrollHeight - el.clientHeight) / 3;
  return (
    <main>
      <section
        ref={ref}
        tabIndex={0}
        aria-label="Field notes"
        onScroll={({ currentTarget: el }) => set(el.scrollTop / stride(el))}
      >
        {titles.map((title, i) => {
          const depth = Math.max(0, step - i);
          return (
            <article
              key={title}
              style={{
                top: i * 5 + "vh",
                transform: "scale(" + (1 - depth * 0.055) + ")",
                filter: "brightness(" + (1 - depth * 0.15) + ")",
              }}
            >
              <img
                src={new URL(`./assets/${i + 5}.jpg`, import.meta.url).href}
                alt=""
              />
              <small>FIELD NOTES　/　0{i + 1}</small>
              <span>{title}</span>
            </article>
          );
        })}
      </section>
      <nav>
        {titles.map((title, i) => (
          <button
            key={title}
            aria-label={title}
            aria-pressed={Math.round(step) === i}
            onClick={() => (ref.current.scrollTop = i * stride(ref.current))}
          />
        ))}
      </nav>
    </main>
  );
}
