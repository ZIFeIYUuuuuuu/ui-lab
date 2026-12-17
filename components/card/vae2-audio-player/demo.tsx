import React from "react";
import {
  AudioPlayer,
  AudioPlayerElement,
  AudioPlayerControlBar,
  AudioPlayerPlayButton,
  AudioPlayerTimeDisplay,
  AudioPlayerTimeRange,
  AudioPlayerDurationDisplay,
  AudioPlayerMuteButton,
} from "./index";
const wave = new ArrayBuffer(44 + 32000);
const header = new DataView(wave);
header.setUint32(0, 0x52494646);
header.setUint32(4, wave.byteLength - 8, true);
header.setUint32(8, 0x57415645);
header.setUint32(12, 0x666d7420);
header.setUint32(16, 16, true);
header.setUint16(20, 1, true);
header.setUint16(22, 1, true);
header.setUint32(24, 8000, true);
header.setUint32(28, 8000, true);
header.setUint16(32, 1, true);
header.setUint16(34, 8, true);
header.setUint32(36, 0x64617461);
header.setUint32(40, 32000, true);
const samples = new Uint8Array(wave, 44);
for (let index = 0; index < samples.length; index++) {
  const time = index / 8000;
  const pitch = [330, 392, 494, 660][Math.floor(time)];
  samples[index] =
    128 + 22 * Math.sin(2 * Math.PI * time * pitch) * Math.exp(-4 * (time % 1));
}
const tone = URL.createObjectURL(new Blob([wave], { type: "audio/wav" }));
export default function Demo() {
  return (
    <AudioPlayer>
      <AudioPlayerElement src={tone} />
      <AudioPlayerControlBar>
        <AudioPlayerPlayButton />
        <AudioPlayerTimeDisplay />
        <AudioPlayerTimeRange />
        <AudioPlayerDurationDisplay />
        <AudioPlayerMuteButton />
      </AudioPlayerControlBar>
    </AudioPlayer>
  );
}
