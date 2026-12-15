import ShinyText from "./ShinyText.jsx";

export default function Index() {
  return (
    <div style={{ position: "relative", width: "100%", height: "calc(100dvh - 2rem)", display: "grid", placeItems: "center", overflow: "hidden", fontSize: "11vw", fontWeight: 800 }}>
      <ShinyText text="Shiny Text" color="#8c82b4" />
    </div>
  );
}
