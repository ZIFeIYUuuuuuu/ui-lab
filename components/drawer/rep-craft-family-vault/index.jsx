import React, {
  useState as state,
  useEffect as effect,
  useRef as ref,
} from "react";
import "./styles.css";
import {
  ChevronLeft,
  ChevronRight,
  Fingerprint,
  KeyRound,
  ShieldCheck,
} from "lucide-react";
export default function Widget() {
  const [n, set] = state(0),
    [done, save] = state(false);
  return (
    <section className="craft-family-vault">
      <div className="box" style={{ height: [215, 310, 248][n] }}>
        <div className="row">
          {n > 0 && (
            <button onClick={() => set(n - 1)} aria-label="Back">
              <ChevronLeft />
            </button>
          )}
          <strong>{["My vault", "Security key", "Confirm setup"][n]}</strong>
          <ShieldCheck className="end" />
        </div>
        <article key={n} className="pop">
          {n === 0 ? (
            <>
              <small>Family wallet • Personal</small>
              <button className="row" onClick={() => set(1)}>
                <KeyRound />
                Security key{" "}
                <small className="end">{done ? "Enabled" : "Set up"}</small>
                <ChevronRight />
              </button>
            </>
          ) : n === 1 ? (
            <>
              <Fingerprint />
              <p>
                Use your fingerprint or face to unlock this wallet on your
                device.
              </p>
              <button className="primary" onClick={() => set(2)}>
                Continue
              </button>
            </>
          ) : (
            <>
              <p>
                Enable a security key for your personal wallet on this device?
              </p>
              <button
                className="primary"
                onClick={() => {
                  save(true);
                  set(0);
                }}
              >
                Confirm
              </button>
            </>
          )}
        </article>
      </div>
    </section>
  );
}
