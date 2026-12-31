import React, { useState } from "react";
import { ArrowLeftRight } from "lucide-react";
import cover from "./assets/cover.jpg";
import "./style.css";

export default function InsetBleed() {
  const [amount, setAmount] = useState(200);
  const [bleed, toggle] = useState(true);
  const inset = amount * 0.08;
  return (
    <main className="foundation token-card">
      <div className="preview">
        <article style={{ "--inset": inset + "px", "--bleed": bleed ? -inset + "px" : "0px" }}>
          <header>
            Trip planning <span>space.{String(amount).padStart(3, "0")}</span>
          </header>
          <img alt="Beach and lagoon" src={cover} />
          <strong>Island field guide</strong>
          <p>Route notes and the packing list.</p>
        </article>
      </div>
      <footer className="controls">
        <label>
          Inset
          <select value={amount} onChange={(event) => setAmount(Number(event.target.value))}>
            {[50, 100, 150, 200, 300, 400].map((value) => (
              <option key={value} value={value}>
                {value * 0.08}px
              </option>
            ))}
          </select>
        </label>
        <button aria-pressed={bleed} onClick={() => toggle(!bleed)}>
          <ArrowLeftRight size={15} />
          Bleed
        </button>
      </footer>
    </main>
  );
}
