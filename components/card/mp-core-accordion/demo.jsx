import React from "react";
import { mountReactDemo } from "../../_shared/mount-react.jsx";
import "../../_shared/tailwind-stage.css";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "./accordion.tsx";
import { ChevronDown } from "lucide-react";
window.React = React;
function Demo() {
  return (
    <Accordion className="w-80 rounded-2xl bg-white px-5 shadow-sm">
      {[
        ["When should I arrive?", "Meet at the trailhead at 6:30 am."],
        ["What should I pack?", "Water, a light jacket and sturdy boots."],
        ["How far is the walk?", "The lakeside loop is 5 km."],
      ].map(([q, a]) => (
        <AccordionItem
          key={q}
          value={q}
          className="border-b border-zinc-100 last:border-0"
        >
          <AccordionTrigger className="flex w-full justify-between py-4 font-medium">
            {q}
            <ChevronDown
              size={18}
              className="transition-transform group-aria-expanded:rotate-180"
            />
          </AccordionTrigger>
          <AccordionContent>
            <p className="pb-4 text-sm text-zinc-500">{a}</p>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
mountReactDemo(Demo);
