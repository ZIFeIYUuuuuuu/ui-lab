import { useRef } from "react";
import ScrollVelocity from "./ScrollVelocity.jsx";

export default function Index() {
  const ref = useRef(null);
  return (
    <div ref={ref} style={{ width: "100%", height: "calc(100dvh - 2rem)", overflowY: "auto", overflowX: "hidden", overscrollBehavior: "contain", textAlign: "center" }}>
      <div style={{ height: "190vh", paddingTop: "12vh" }}>
        <p style={{ opacity: 0.65, letterSpacing: "0.15em" }}>SCROLL ↓</p>
        <div style={{ position: "sticky", top: "30vh", marginTop: "13vh" }}>
          <ScrollVelocity scrollContainerRef={ref} texts={["React Bits", "Scroll faster"]} velocity={55} />
        </div>
      </div>
    </div>
  );
}
