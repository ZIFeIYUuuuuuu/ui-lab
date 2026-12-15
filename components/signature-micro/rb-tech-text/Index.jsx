import TechText from "./TechText.jsx";

export default function Index() {
  return (
    <div style={{ position: "relative", width: "100%", height: "calc(100dvh - 2rem)", display: "grid", placeItems: "center", overflow: "hidden" }}>
      <TechText text="Design" accentColor="#a78bfa" />
    </div>
  );
}
