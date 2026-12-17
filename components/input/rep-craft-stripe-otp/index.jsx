import React, {
  useState as state,
  useEffect as effect,
  useRef as ref,
} from "react";
import "./styles.css";
import { LockKeyhole } from "lucide-react";
export default function Widget() {
  const [v, set] = state("");
  return (
    <section className="craft-stripe-otp">
      <div className="box">
        <LockKeyhole /> <b>Enter your code</b>
        <label className="row">
          <input
            autoFocus
            aria-label="Six-digit code"
            autoComplete="one-time-code"
            inputMode="numeric"
            value={v}
            onChange={(e) =>
              set(e.target.value.replace(/[^0-9]/g, "").slice(0, 6))
            }
          />
          {Array.from({ length: 6 }, (_, i) => (
            <span
              className={
                v.length === 6 ? "ok" : v.length === i ? "current" : ""
              }
              style={{ animationDelay: i * 55 + "ms" }}
              key={i}
            >
              {v[i]}
            </span>
          ))}
        </label>
        <small aria-live="polite">
          {v.length === 6
            ? "✓ All six digits entered"
            : "Type or paste six digits"}
        </small>
      </div>
    </section>
  );
}
