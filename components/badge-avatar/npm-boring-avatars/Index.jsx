import React, { useState } from "react";
import Avatar from "boring-avatars";
import "./demo.css";
export default function Demo() {
  const [variant, set] = useState("beam"),
    [seed, edit] = useState("Mika");
  return (
    <main>
      <section>
        {[seed, "Yuki", "Noa", "Ari", "Xan"].map((name, i) => (
          <Avatar
            key={i}
            size="100%"
            name={name}
            variant={variant}
            colors={["#231b39", "#fa675b", "#ffc755", "#9980ff", "#80d8bf"]}
          />
        ))}
      </section>
      <nav>
        {["beam", "bauhaus", "marble", "ring"].map((k) => (
          <button key={k} aria-pressed={variant === k} onClick={() => set(k)}>
            {k}
          </button>
        ))}
      </nav>
      <label>
        First avatar
        <input
          value={seed}
          aria-label="First avatar name"
          onChange={(e) => edit(e.target.value)}
        />
      </label>
    </main>
  );
}
