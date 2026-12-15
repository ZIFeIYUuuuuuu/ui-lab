import Shuffle from "./Shuffle.jsx";

export default function Index() {
  return (
    <div style={{ position: "relative", width: "100%", height: "calc(100dvh - 2rem)", display: "grid", placeItems: "center", overflow: "hidden" }}>
      <Shuffle text="Shuffle" style={{ fontSize: "10vw", fontWeight: 800 }} />
    </div>
  );
}
