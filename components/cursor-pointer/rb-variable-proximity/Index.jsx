import { useRef } from "react";
import VariableProximity from "./VariableProximity.jsx";

export default function Index() {
  const ref = useRef(null);
  return (
    <div ref={ref} style={{ position: "relative", width: "100%", height: "calc(100dvh - 2rem)", display: "grid", placeItems: "center", overflow: "hidden" }}>
      <VariableProximity label="Come closer" containerRef={ref} radius={135} fontSize="11vw" lift={0.1} />
    </div>
  );
}
