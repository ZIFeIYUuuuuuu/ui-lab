import TextPressure from "./TextPressure.jsx";
import fontUrl from "./font.css?url";

export default function Index() {
  return (
    <div style={{ position: "relative", width: "96%", height: "25vw" }}>
      <TextPressure text="Pressure" fontUrl={fontUrl} />
    </div>
  );
}
