import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    <div style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      width: "100%",
      height: "100%",
      background: "#d6f88f",
      color: "#1d2512",
      borderRadius: 7,
      fontSize: 17,
      fontWeight: 700,
    }}>
      UI
    </div>,
    size,
  );
}
