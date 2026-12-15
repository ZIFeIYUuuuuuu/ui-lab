import React from "react";
import { Music, Camera, Cloud, Mail, Heart, Calendar } from "lucide-react";
import GlassIcons from "./GlassIcons.jsx";

export default function Index() {
  return (
    <GlassIcons
      size={62}
      gap={42}
      items={[
        { label: "Music", color: "purple", icon: <Music /> },
        { label: "Photos", color: "orange", icon: <Camera /> },
        { label: "Cloud", color: "blue", icon: <Cloud /> },
        { label: "Mail", color: "green", icon: <Mail /> },
        { label: "Health", color: "red", icon: <Heart /> },
        { label: "Calendar", color: "indigo", icon: <Calendar /> },
      ]}
    />
  );
}
