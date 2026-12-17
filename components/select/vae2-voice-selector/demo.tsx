import React from "react";
import {
  VoiceSelector,
  VoiceSelectorTrigger,
  VoiceSelectorContent,
  VoiceSelectorInput,
  VoiceSelectorList,
  VoiceSelectorEmpty,
  VoiceSelectorItem,
} from "./index";

export default function Demo() {
  const [value, setValue] = React.useState("");
  const [open, setOpen] = React.useState(false);
  return (
    <VoiceSelector value={value} open={open} onOpenChange={setOpen}>
      <VoiceSelectorTrigger className="w-full rounded-lg border p-3">
        {value || "Select voice ↓"}
      </VoiceSelectorTrigger>
      <VoiceSelectorContent>
        <VoiceSelectorInput placeholder="Search voices" />
        <VoiceSelectorList>
          <VoiceSelectorEmpty>No matches</VoiceSelectorEmpty>
          {["Alto", "Tenor", "Bass"].map((name) => (
            <VoiceSelectorItem
              key={name}
              value={name}
              onSelect={() => {
                setValue(name);
                setOpen(false);
              }}
            >
              {name}
            </VoiceSelectorItem>
          ))}
        </VoiceSelectorList>
      </VoiceSelectorContent>
    </VoiceSelector>
  );
}
