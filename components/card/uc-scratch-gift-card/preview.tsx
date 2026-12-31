import { useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { ScratchPanel, type ScratchPanelActions } from "./scratch-panel";
import coast from "./assets/coast.jpg";
import "./fonts.css";

export default function Preview() {
  const actions = useRef<ScratchPanelActions>(null);
  const [revealed, setRevealed] = useState(false);
  return (
    <main className="grid h-dvh place-items-center bg-[#eff0f3] p-5 font-[Inter,sans-serif]">
      <div className="relative w-[min(360px,85vw)] rounded-3xl bg-white p-2 shadow-lg shadow-black/10">
        <ScratchPanel actionsRef={actions} label="Scratch to uncover the coast"
          className="h-[min(58dvh,220px)]" brushSize={32} onRevealedChange={setRevealed}>
          <img className="size-full object-cover" src={coast} alt="Sunset over a sandy coastline"/>
        </ScratchPanel>
        {revealed && <button className="absolute right-5 bottom-5 grid size-9 place-items-center rounded-full bg-white/90 shadow"
          aria-label="Reset foil" onClick={() => actions.current?.reset()}><RotateCcw size={17}/></button>}
      </div>
    </main>
  );
}
