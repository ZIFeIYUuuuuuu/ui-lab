import React, { useState } from "react";
import { motion } from "motion/react";
import { VolumeX, Volume2 } from "lucide-react";

const spring = { type: "spring", stiffness: 460, damping: 32 };

export default function MuteTrackSwitch() {
  const [on, setOn] = useState(false);
  return <button type="button" role="switch" aria-label="播放声音" aria-checked={on} onClick={() => setOn(!on)}
    className={'relative flex h-12 w-24 items-center justify-around rounded-full transition-colors ' + (on ? 'bg-[#1a73e8] text-white' : 'bg-[#dadce0] text-[#202124]')}>
    <motion.span className="absolute left-1 top-1 size-10 rounded-full bg-white" animate={{ x: on ? 48 : 0 }} transition={spring} />
    <VolumeX className="relative" size={18} /><Volume2 className={'relative ' + (on ? 'text-[#1a73e8]' : '')} size={18} />
  </button>;
}
