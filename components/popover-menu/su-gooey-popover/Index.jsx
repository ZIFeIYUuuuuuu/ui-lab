/*
MIT License

Copyright (c) 2024 Eduardo Calvo

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
import React from "react";
import { motion } from "motion/react";
import { Plus, Copy, Star, Share2 } from "lucide-react";
function Demo() {
  const [open, set] = React.useState(false),
    [msg, say] = React.useState("");
  const id = React.useId();
  const names = ["复制", "收藏", "分享"];
  const positions = [
    [-64, -48],
    [0, -82],
    [64, -48],
    [0, 0],
  ];
  return (
    <section className="relative h-48 w-56">
      <svg width="0" height="0">
        <defs>
          <filter id={id} x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="8" />
            <feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 24 -10" />
          </filter>
        </defs>
      </svg>
      {[false, true].map((icons) => (
        <div
          key={String(icons)}
          style={{ filter: icons ? void 0 : "url(#" + id + ")" }}
        >
          {[Copy, Star, Share2, Plus].map((Icon, i) => {
            const [x, y] = positions[i];
            const props = {
              animate: { x: open ? x : 0, y: open ? y : 0, opacity: icons && i < 3 && !open ? 0 : 1 },
              transition: { type: "spring", stiffness: 340, damping: 24 },
              className:
                "absolute left-[90px] top-[112px] grid size-11 place-items-center rounded-full " +
                (icons ? "text-white" : "bg-sky-500"),
            };
            return icons ? (
              <motion.button
                {...props}
                key={i}
                aria-label={names[i] ?? "快捷菜单"}
                disabled={i < 3 && !open}
                onClick={() => {
                  if (i < 3) say(names[i]);
                  set(!open);
                }}
              >
                <Icon size={20} />
              </motion.button>
            ) : (
              <motion.div {...props} key={i} />
            );
          })}
        </div>
      ))}
      <output className="absolute inset-x-0 bottom-0 text-center text-sm">
        {msg}
      </output>
    </section>
  );
}
export { Demo as default };
