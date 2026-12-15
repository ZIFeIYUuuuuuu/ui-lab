import { useRef } from "react";
import ScrollFloat from "./ScrollFloat.jsx";

export default function Index() {
  const ref = useRef(null);
  return (
    <div ref={ref} style={{ width: "100%", height: "calc(100dvh - 2rem)", overflowY: "auto", overflowX: "hidden", overscrollBehavior: "contain", textAlign: "center" }}>
      <div style={{ height: "190vh", paddingTop: "12vh" }}>
        <p style={{ opacity: 0.65, letterSpacing: "0.15em" }}>SCROLL ↓</p>
        <div style={{ margin: "39vh auto 0", width: "90%" }}>
          <ScrollFloat scrollContainerRef={ref} scrollStart="top bottom" scrollEnd="center center">Float into view</ScrollFloat>
        </div>
      </div>
    </div>
  );
}
