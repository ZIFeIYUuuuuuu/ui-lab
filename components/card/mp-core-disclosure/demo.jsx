import React from "react";
import { mountReactDemo } from "../../_shared/mount-react.jsx";
import "../../_shared/tailwind-stage.css";
import {
  Disclosure,
  DisclosureContent,
  DisclosureTrigger,
} from "./disclosure.tsx";
import { ChevronDown, MapPin } from "lucide-react";
window.React = React;
function Demo() {
  return (
    <Disclosure className="w-80 rounded-2xl bg-white p-5 shadow-sm">
      <DisclosureTrigger>
        <button className="flex w-full items-center gap-3 font-medium">
          <MapPin size={19} />
          Lake walk
          <ChevronDown className="ml-auto" size={18} />
        </button>
      </DisclosureTrigger>
      <DisclosureContent>
        <p className="pt-4 text-sm text-zinc-500">
          Meet at the north gate at 6:30 am. Follow the shoreline to the old
          pier.
        </p>
      </DisclosureContent>
    </Disclosure>
  );
}
mountReactDemo(Demo);
