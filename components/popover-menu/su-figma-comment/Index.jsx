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
import { useState } from "react";
import { motion } from "motion/react";
function Demo() {
  const trigger = React.useRef(null);
  const [open, set] = useState(false);
  const [reply, write] = useState("");
  const [posted, post] = useState("");
  return (
    <section
      className="grid h-[216px] w-[min(88vw,410px)] place-items-center rounded-2xl"
      style={{
        background:
          "radial-gradient(#cbd5e1 1px,transparent 1px) 0 0 / 14px 14px",
      }}
    >
      <motion.div
        layout
        onBlur={event => {
          if (!event.currentTarget.contains(event.relatedTarget)) set(false);
        }}
        onKeyDown={event => {
          if (event.key === "Escape") {
            set(false);
            trigger.current?.focus();
          }
        }}
        onMouseEnter={() => set(true)}
        onMouseLeave={() => set(false)}
        className="rounded-2xl rounded-bl-sm bg-white p-2 shadow-lg"
      >
        <button
          ref={trigger}
          aria-expanded={open}
          onClick={() => set(value => !value)}
          className="grid size-9 place-items-center rounded-full bg-violet-200 font-bold text-indigo-900"
        >
          M
        </button>
        {open && (
          <form
            className="grid w-52 gap-2 p-2 text-sm"
            onSubmit={(e) => {
              e.preventDefault();
              post(reply);
              write("");
            }}
          >
            <b>Mina Chen</b>
            <p>这里的留白可以再多一点吗？</p>
            {posted && <p>{posted}</p>}
            <input
              aria-label="回复"
              placeholder="回复评论…"
              value={reply}
              onChange={(e) => write(e.target.value)}
              className="rounded-lg bg-slate-100 p-2"
            />
          </form>
        )}
      </motion.div>
    </section>
  );
}
export { Demo as default };
