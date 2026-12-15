import ScrambledText from "./ScrambledText.jsx";

export default function Index() {
  return (
    <div style={{ position: "relative", width: "100%", height: "calc(100dvh - 2rem)", display: "grid", placeItems: "center", overflow: "hidden" }}>
      <ScrambledText scrambleColor="#a78bfa">Move your cursor through the letters. Click to scramble them again.</ScrambledText>
    </div>
  );
}
