import { memo, useId } from "react";

// One repeatable colour key links the navigator, library and current project.
const palettes = [
  ["#fce2cc", "#ff9b40", "#ed5638", "#8f173a", "#fff0b6"],
  ["#fbe0ec", "#ffb7bb", "#ed4e90", "#70167e", "#fff3c7"],
  ["#ddedff", "#6cdeff", "#3285ed", "#182390", "#f8fff3"],
  ["#d3f2e9", "#86f5cd", "#09af92", "#034b63", "#e6ff97"],
  ["#faeaba", "#ebd555", "#d58019", "#7e2d10", "#fff5d8"],
  ["#e3e7ff", "#9cbfff", "#6950ff", "#231084", "#e9d8ff"],
] as const;
function seed(name: string) {
  return [...name].reduce((n, v) => (n * 33 + v.charCodeAt(0)) >>> 0, 0);
}
export const ProjectGlyph = memo(function ProjectGlyph({
  name,
}: {
  name: string;
}) {
  const id = useId();
  const code = seed(name);
  const [, top, mid, base] = palettes[code % palettes.length]!;
  return (
    <svg viewBox="0 0 28 28" aria-hidden="true" className="project-glyph">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2=".8" y2="1">
          <stop stopColor={top} />
          <stop offset=".53" stopColor={mid} />
          <stop offset="1" stopColor={base} />
        </linearGradient>
      </defs>
      <rect width="28" height="28" rx="8" fill={"url(#" + id + ")"} />
      <g
        stroke="white"
        strokeWidth="1.8"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {code % 3 === 0 ? (
          <path d="M6 10.5 14 6l8 4.5-8 4.4zM6 14.5l8 4.4 8-4.4M6 18.3l8 4.4 8-4.4" />
        ) : code % 3 === 1 ? (
          <path d="M6 17l5-8 5 8 5-8M10 20h9" />
        ) : (
          <path d="M14 5.5 22.5 14 14 22.5 5.5 14zM14 10.5l3.5 3.5-3.5 3.5-3.5-3.5z" />
        )}
      </g>
    </svg>
  );
});
export const Cover = memo(function Cover({ name }: { name: string }) {
  const id = useId(),
    key = seed(name);
  const [paper, light, primary, shade, rim] = palettes[key % palettes.length]!;
  const fan = key % 3 === 2;
  return (
    <svg
      className="project-cover"
      viewBox="0 0 500 180"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={id + "p"} x2=".9" y2=".6">
          <stop stopColor={paper} />
          <stop offset="1" stopColor={light} />
        </linearGradient>
        <linearGradient id={id + "f"} x1=".08" y1="0" x2=".8" y2="1">
          <stop stopColor={rim} />
          <stop offset=".22" stopColor={light} />
          <stop offset=".54" stopColor={primary} />
          <stop offset=".93" stopColor={shade} />
        </linearGradient>
        <linearGradient id={id + "s"} x2="1" y2=".1">
          <stop stopColor={shade} />
          <stop offset=".26" stopColor={primary} />
          <stop offset=".48" stopColor={light} />
          <stop offset=".59" stopColor={rim} />
          <stop offset=".8" stopColor={primary} />
          <stop offset="1" stopColor={shade} />
        </linearGradient>
        <pattern
          id={id + "d"}
          width="10"
          height="10"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="5" cy="5" r=".85" fill={shade} opacity=".22" />
        </pattern>
      </defs>
      <rect width="500" height="180" fill={"url(#" + id + "p)"} />
      <rect width="500" height="180" fill={"url(#" + id + "d)"} />
      <g
        stroke="#fff"
        strokeWidth=".75"
        strokeOpacity=".52"
        fill={"url(#" + id + (fan ? "f" : "s") + ")"}
      >
        {Array.from({ length: 55 }, (_, i) => {
          const t = i / 54;
          if (fan)
            return (
              <rect
                key={i}
                width="204"
                height="206"
                rx="34"
                x="-102"
                y="-103"
                transform={
                  "translate(" +
                  (105 + 308 * t) +
                  " " +
                  (214 - 236 * Math.sin(t * 2.76)) +
                  ") rotate(" +
                  (-24 + 145 * t) +
                  ")"
                }
              />
            );
          const y = 45 + 135 * t;
          return (
            <path
              key={i}
              d={
                "M-20 " +
                y +
                " C130 " +
                (y - 200 + 230 * t) +
                " 202 " +
                (y + 232 - 122 * t) +
                " 346 " +
                (y - 5 - 84 * t) +
                " Q436 " +
                (y - 154 - 14 * t) +
                " 530 " +
                (y - 114 + 113 * t) +
                " L540 400 H-20 Z"
              }
            />
          );
        })}
      </g>
    </svg>
  );
});
export function PickArt() {
  const id = useId();
  return (
    <svg
      className="pick-art"
      viewBox="0 0 248 132"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={id} x2=".1" y2="1">
          <stop stopColor="var(--art-card-top, #fff)" />
          <stop offset="1" stopColor="var(--art-card-bot, #eef0ff)" />
        </linearGradient>
        <linearGradient id={id + "b"} x2=".3" y2="1">
          <stop stopColor="#8d89ff" />
          <stop offset="1" stopColor="#4433ce" />
        </linearGradient>
      </defs>
      <g transform="rotate(-9 125 69)">
        <rect
          x="71"
          y="28"
          width="106"
          height="74"
          rx="10"
          stroke="var(--art-back-stroke, #c5c7ea)"
          strokeDasharray="4 3"
          fill="var(--art-back-fill, #e6e7fb)"
        />
        <rect
          x="77"
          y="22"
          width="106"
          height="74"
          rx="10"
          stroke="var(--art-mid-stroke, #c7c9e7)"
          fill="var(--art-mid-fill, #f6f6ff)"
        />
      </g>
      <g className="art-tile">
        <rect
          x="68"
          y="32"
          width="112"
          height="74"
          rx="8"
          fill={"url(#" + id + ")"}
          stroke="var(--art-card-stroke, #cfceea)"
        />
        <circle cx="85" cy="48" r="5" fill="var(--art-dot, #a4a5ee)" />
        <path
          d="M96 48h46 M82 61h83 M82 68h57"
          strokeLinecap="round"
          strokeWidth="4"
          stroke="var(--art-line, #d4d6ed)"
        />
        <rect
          x="80"
          y="80"
          width="44"
          height="14"
          rx="5"
          fill={"url(#" + id + "b)"}
        />
        <path
          d="M63 27h122v84H63z"
          stroke="var(--accent, #6860e8)"
          strokeWidth="1.25"
        />
        {[
          [63, 27],
          [185, 27],
          [63, 111],
          [185, 111],
        ].map(([x, y]) => (
          <rect
            key={x! + ":" + y}
            x={x! - 3}
            y={y! - 3}
            width="6"
            height="6"
            fill="var(--art-handle-fill, white)"
            stroke="var(--accent, #5246d9)"
            strokeWidth="1.4"
            rx="1"
          />
        ))}
      </g>
      <path
        className="art-cursor"
        d="M156 77l31 14-13 4 9 14-8 5-9-15-7 11z"
        fill="var(--art-cursor-fill, #272345)"
        stroke="var(--art-cursor-stroke, #fff)"
        strokeWidth="3"
        strokeLinejoin="round"
      />
    </svg>
  );
}
