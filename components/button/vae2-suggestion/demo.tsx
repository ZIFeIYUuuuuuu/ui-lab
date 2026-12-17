import React from "react";
import { Suggestions, Suggestion } from "./index";

export default function Demo() {
  const [value, setValue] = React.useState("");
  return (
    <div className="grid gap-4">
      <input
        className="rounded-lg border p-3"
        value={value}
        placeholder="Ask anything"
        onChange={(event) => setValue(event.target.value)}
      />
      <Suggestions>
        {["Summarize", "Explain", "Translate"].map((label) => (
          <Suggestion key={label} suggestion={label} onClick={setValue} />
        ))}
      </Suggestions>
    </div>
  );
}
