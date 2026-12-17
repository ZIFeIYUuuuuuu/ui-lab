import React from "react";
import { Transcription, TranscriptionSegment } from "./index";

export default function Demo() {
  const [value, setValue] = React.useState("");
  return (
    <Transcription
      segments={["Choose a phrase.", "Jump to its start.", "Read along."].map(
        (text, index) => ({ text, startSecond: index, endSecond: index + 1 }),
      )}
      currentTime={Number(value)}
      onSeek={(time) => setValue(String(time))}
    >
      {(segment, index) => (
        <TranscriptionSegment key={index} segment={segment} index={index} />
      )}
    </Transcription>
  );
}
