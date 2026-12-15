import React from "react";
import { House, Music, Camera, Mail, Compass } from "lucide-react";
import Dock from "./Dock.jsx";

export default function Index() {
  return (
    <div style={{ position: "relative", width: "100vw", height: 112 }}>
      <Dock
        baseItemSize={44}
        magnification={64}
        items={[
          { label: "Home", icon: <House /> },
          { label: "Music", icon: <Music /> },
          { label: "Photos", icon: <Camera /> },
          { label: "Mail", icon: <Mail />, badge: 3 },
          { label: "Explore", icon: <Compass /> },
        ]}
      />
    </div>
  );
}
