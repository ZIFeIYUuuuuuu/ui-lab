import TextCursor from "./TextCursor.jsx";

export default function Index() {
  return (
    <div style={{ position: "relative", width: "100%", height: "calc(100dvh - 2rem)", display: "grid", placeItems: "center", overflow: "hidden" }}>
      <span style={{ position: "absolute", opacity: 0.45, fontSize: "5vw" }}>Move your cursor</span>
      <TextCursor text="Hello!" color="#baa8ff" spacing={55} />
    </div>
  );
}
