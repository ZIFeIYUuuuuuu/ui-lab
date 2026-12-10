/*
MIT License

Copyright (c) Animata

Permission is hereby granted, free of charge, to any person obtaining
a copy of this software and associated documentation files (the
"Software"), to deal in the Software without restriction, including
without limitation the rights to use, copy, modify, merge, publish,
distribute, sublicense, and/or sell copies of the Software, and to
permit persons to whom the Software is furnished to do so, subject to
the following conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE
LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION
OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION
WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
*/
import React from "react";
var cn = (...args) =>
  args
    .flatMap((a) =>
      typeof a === "string" ? [a] : Object.keys(a || {}).filter((k) => a[k]),
    )
    .join(" ");
var cards = [
  {
    id: "notes",
    label: "Notes",
    title: "Kitchen remodel",
    lines: ["Farmhouse sink", "Subway tiles", "Open shelving"],
    tone: "text-amber-600 dark:text-amber-400",
  },
  {
    id: "shopping",
    label: "Shopping",
    title: "This week",
    lines: ["Milk", "Eggs", "Spaghetti"],
    tone: "text-sky-600 dark:text-sky-400",
  },
  {
    id: "reminders",
    label: "Reminders",
    title: "Saturday",
    lines: ["Museum tickets", "Groceries", "Call mom"],
    tone: "text-rose-600 dark:text-rose-400",
  },
  {
    id: "ideas",
    label: "Ideas",
    title: "Weekend trip",
    lines: ["Lake cabin", "Night hike", "Farmers market"],
    tone: "text-violet-600 dark:text-emerald-400",
  },
];
function Card({ card }) {
  return (
    <div className="flex h-52 w-40 flex-col rounded-3xl [corner-shape:squircle] bg-white p-4 text-card-foreground shadow-[0_0_0_1px_rgb(0_0_0/0.05),0_1px_1px_rgb(0_0_0/0.03),0_8px_16px_-6px_rgb(0_0_0/0.12)] dark:bg-zinc-900 dark:shadow-[0_0_0_1px_rgb(255_255_255/0.08),inset_0_1px_0_rgb(255_255_255/0.06),0_12px_24px_-8px_rgb(0_0_0/0.6)]">
      <span
        className={cn(
          "text-[11px] font-semibold uppercase tracking-wider",
          card.tone,
        )}
      >
        {card.label}
      </span>
      <span className="mt-1 text-[15px] font-semibold leading-tight">
        {card.title}
      </span>
      <ul className="mt-auto flex flex-col gap-1.5 text-[13px] text-muted-foreground">
        {card.lines.map((line) => (
          <li key={line} className="flex items-center gap-2">
            <span
              className={cn(
                "size-1.5 shrink-0 rounded-full bg-current",
                card.tone,
              )}
            />
            {line}
          </li>
        ))}
      </ul>
    </div>
  );
}
function CardSpread({ className }) {
  return (
    <div
      className={cn(
        "card-spread flex flex-col items-center gap-6 py-6",
        className,
      )}
    >
      <label
        style={{ zIndex: 50 }}
        className="card-spread-open relative z-50 inline-flex cursor-pointer select-none items-center rounded-full border border-border bg-background px-3.5 py-1.5 font-medium text-[15px] text-foreground transition-colors hover:bg-accent/10"
      >
        <input type="checkbox" className="card-spread-toggle sr-only" />
        <span className="card-spread-open__text card-spread-open__text--expand">
          Spread cards
        </span>
        <span className="card-spread-open__text card-spread-open__text--collapse">
          Stack cards
        </span>
      </label>

      <div
        style={{ height: 220, width: 480 }}
        className="card-spread-stage relative h-60 w-[30rem] max-w-full"
      >
        {cards.map((card) => (
          <div
            key={card.id}
            className="card-spread-item absolute bottom-0 left-1/2 origin-bottom"
          >
            <Card card={card} />
          </div>
        ))}
      </div>
    </div>
  );
}

function Demo() {
  return (
    <div style={{ zoom: 0.69 }}>
      <style>
        {
          "@layer components {\n  .card-spread {\n    --ease-throw: cubic-bezier(0.22, 1.18, 0.36, 1);\n    --ease-gather: cubic-bezier(0.33, 1, 0.68, 1);\n  }\n\n  /* Every card sits at the stage's bottom center; transforms alone stack or fan them. */\n  .card-spread-item {\n    /* Stacked: a loose pile with a hint of each card behind. */\n    --x: 0rem;\n    --y: 0rem;\n    --r: var(--deck-r);\n    transform: translate3d(calc(-50% + var(--x)), var(--y), 0) rotate(var(--r));\n    transition: transform 520ms var(--ease-gather);\n  }\n\n  .card-spread-item:nth-child(1) {\n    --deck-r: -4deg;\n    --fan-x: -9.5rem;\n    --fan-y: 1.25rem;\n    --fan-r: -14deg;\n    --peek-r: -7deg;\n  }\n\n  .card-spread-item:nth-child(2) {\n    --deck-r: -1.5deg;\n    --fan-x: -3.25rem;\n    --fan-y: 0rem;\n    --fan-r: -5deg;\n    --peek-r: -3deg;\n  }\n\n  .card-spread-item:nth-child(3) {\n    --deck-r: 1.5deg;\n    --fan-x: 3.25rem;\n    --fan-y: 0rem;\n    --fan-r: 5deg;\n    --peek-r: 3deg;\n  }\n\n  .card-spread-item:nth-child(4) {\n    --deck-r: 4deg;\n    --fan-x: 9.5rem;\n    --fan-y: 1.25rem;\n    --fan-r: 14deg;\n    --peek-r: 7deg;\n  }\n\n  /* Hover peek on the stacked deck: the pile loosens a little. */\n  .card-spread:not(:has(.card-spread-toggle:checked)) .card-spread-stage:hover .card-spread-item {\n    --r: var(--peek-r);\n    transition-duration: 300ms;\n  }\n\n  /* Spread: the cards throw out into a fan, outer cards farthest. */\n  .card-spread-stage:hover .card-spread-item,.card-spread:has(.card-spread-toggle:checked) .card-spread-item {\n    --x: var(--fan-x);\n    --y: var(--fan-y);\n    --r: var(--fan-r);\n    transition: transform 480ms var(--ease-throw);\n  }\n\n  .card-spread:has(.card-spread-toggle:checked) .card-spread-item:nth-child(2),\n  .card-spread:has(.card-spread-toggle:checked) .card-spread-item:nth-child(3) {\n    transition-delay: 30ms;\n  }\n\n  .card-spread-open:has(.card-spread-toggle:focus-visible) {\n    outline: 2px solid #ffcc00;\n    outline-offset: 2px;\n  }\n\n  .card-spread-open__text--collapse {\n    display: none;\n  }\n\n  .card-spread:has(.card-spread-toggle:checked) .card-spread-open__text--expand {\n    display: none;\n  }\n\n  .card-spread:has(.card-spread-toggle:checked) .card-spread-open__text--collapse {\n    display: inline;\n  }\n\n  @media (prefers-reduced-motion: reduce) {\n    .card-spread-item {\n      transition-duration: 0.01ms !important;\n    }\n  }\n}\n"
        }
      </style>
      <CardSpread />
    </div>
  );
}
export { Demo as default };
