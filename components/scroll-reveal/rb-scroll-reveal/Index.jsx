import { useRef } from "react";
import ScrollReveal from "./ScrollReveal.jsx";

export default function Index() {
  const ref = useRef(null);
  return (
    <div ref={ref} style={{ width: "100%", height: "calc(100dvh - 2rem)", overflowY: "auto", overflowX: "hidden", overscrollBehavior: "contain", textAlign: "center" }}>
      <div style={{ height: "190vh", paddingTop: "12vh" }}>
        <p style={{ opacity: 0.65, letterSpacing: "0.15em" }}>SCROLL ↓</p>
        <div style={{ margin: "39vh auto 0", width: "90%" }}>
          <ScrollReveal scrollContainerRef={ref} wordAnimationEnd="center center" rotationEnd="center center">Every word comes into focus as you scroll.</ScrollReveal>
        </div>
      </div>
    </div>
  );
}
