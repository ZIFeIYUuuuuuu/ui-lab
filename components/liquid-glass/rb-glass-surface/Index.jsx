import React from "react";
import { Waves } from "lucide-react";
import GlassSurface from "./GlassSurface.jsx";
import photo0 from "./assets/0.jpg";
export default function Index() {
  const [strong, setStrong] = React.useState(true);
  return (
    <div
      style={{
        display: "grid",
        placeItems: "center",
        width: "100vw",
        height: "100dvh",
        background: "center / cover url(" + photo0 + ")",
      }}
    >
      <GlassSurface
        width={240}
        height={88}
        borderRadius={44}
        distortionScale={strong ? -260 : -70}
      >
        <button
          onClick={() => setStrong(!strong)}
          aria-pressed={strong}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            color: "white",
            background: "none",
            border: 0,
            cursor: "pointer",
            font: "600 18px system-ui",
            textShadow: "0 1px 6px #222",
          }}
        >
          <Waves />
          {strong ? "Deep glass" : "Soft glass"}
        </button>
      </GlassSurface>
    </div>
  );
}
