import React, {
  useState as state,
  useEffect as effect,
  useRef as ref,
} from "react";
import "./styles.css";
import { Cpu, Layers, Sigma } from "lucide-react";
export default function Widget() {
  const [batch, set] = state(4),
    [data, record] = state([]);
  effect(() => {
    let id = setInterval(() => {
      const start = performance.now();
      let norm = 0;
      for (let i = 0; i < batch * 50000; i++) norm += Math.sin(i) ** 2;
      record((a) => [...a.slice(-31), { ms: performance.now() - start, norm }]);
    }, 540);
    return () => clearInterval(id);
  }, [batch]);
  return (
    <section className="craft-tailark-bento">
      <div className="grid">
        <article>
          <div className="row">
            <Cpu />
            Local compute <small className="end">● Live</small>
          </div>
          <h1>
            {data.at(-1)?.ms.toFixed(1) ?? "–"} <small>ms / batch</small>
          </h1>
          <div className="bars">
            {data.map((x, i) => (
              <i key={i} style={{ height: Math.min(100, x.ms * 16) + "%" }} />
            ))}
          </div>
        </article>
        <article>
          <Layers />
          <h2>Batch size</h2>
          {[1, 4, 8].map((x) => (
            <button
              key={x}
              className={x === batch ? "on" : ""}
              onClick={() => set(x)}
            >
              {x}×
            </button>
          ))}
        </article>
        <article>
          <Sigma />
          <h2>{Math.round(data.at(-1)?.norm || 0).toLocaleString()}</h2>
          <small>Sum of squares</small>
        </article>
      </div>
    </section>
  );
}
