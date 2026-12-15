import TextType from "./TextType.jsx";

export default function Index() {
  return (
    <div style={{ position: "relative", width: "100%", height: "calc(100dvh - 2rem)", display: "grid", placeItems: "center", overflow: "hidden", fontSize: "11vw", fontWeight: 800 }}>
      <TextType text={["Hello, world.", "Keep typing."]} cursorColor="#aa93ff" />
    </div>
  );
}
