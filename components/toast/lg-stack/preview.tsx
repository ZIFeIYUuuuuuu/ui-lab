import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { GlassButton } from "../../_shared/liquid-glass/glass-button";
import { createToaster, GlassToaster } from "./glass-toast";
import photo from "./assets/0.jpg";

export default function Preview() {
  const [toast] = useState(() => createToaster({ duration: 5400 }));
  const [saved, setSaved] = useState(false);
  useEffect(() => () => void toast.dismiss(), [toast]);
  function toggle() {
    setSaved(!saved);
    toast(saved ? "Removed from favorites" : "Added to favorites", {
      description: "Highland morning",
      action: { label: "Undo", onAction: () => setSaved(saved) },
    });
  }
  return (
    <div className="relative isolate flex h-[min(80dvh,380px)] w-[min(90vw,490px)] items-end justify-end overflow-hidden rounded-[24px] p-4">
      <img
        src={photo}
        alt="Highland morning"
        className="absolute inset-0 -z-10 size-full object-cover"
      />
      <GlassButton
        onClick={toggle}
        aria-pressed={saved}
        icon={<Heart size={17} fill={saved ? "currentColor" : "none"} />}
      >
        {saved ? "Saved" : "Save"}
      </GlassButton>
      <GlassToaster toaster={toast} title="Favorites" />
    </div>
  );
}
