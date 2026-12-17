import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import * as C from "./prompt-library";
import "./demo.css";

const prompts = ["Summarize", "Translate", "Rewrite"].map((title, i) => ({
  id: title,
  title,
  description: ["Key points", "English edition", "Plain language"][i],
  prompt: [
    "Summarize the following in three bullets.",
    "Translate this text into English.",
    "Rewrite this passage in plain language.",
  ][i],
}));
function Demo() {
  const [v, set] = useState("");
  return (
    <div className="grid place-items-center [&>*]:max-w-full">
      <C.PromptLibrary prompts={prompts} onInsert={set}>
        <C.PromptLibraryTrigger label="Prompt library" />
        <C.PromptLibraryContent align="center">
          <C.PromptLibrarySearch />
          <C.PromptLibraryList>
            <C.PromptLibraryEmpty />
            {prompts.map((prompt) => (
              <C.PromptLibraryItem
                key={prompt.id}
                prompt={prompt}
                disablePreview
              />
            ))}
          </C.PromptLibraryList>
        </C.PromptLibraryContent>
        <textarea
          className="mt-3 w-full rounded-xl border bg-white p-3"
          placeholder="Choose a prompt…"
          value={v}
          onChange={(e) => set(e.target.value)}
        />
      </C.PromptLibrary>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<Demo />);
