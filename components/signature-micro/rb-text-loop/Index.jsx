import TextLoop from "./TextLoop.jsx";

export default function Index() {
  return (
    <div style={{ position: "relative", width: "100%", height: "calc(100dvh - 2rem)", display: "grid", placeItems: "center", overflow: "hidden" }}>
      <TextLoop text="React Bits" draggable />
    </div>
  );
}
