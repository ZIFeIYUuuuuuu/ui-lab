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
export default function Demo() {
  const [lights, set] = React.useState([true, false, false, true]);
  return (
    <section className="w-64 rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
      <header className="flex justify-between mb-4 font-semibold">
        Switchboard <output>{lights.filter(Boolean).length} / 4</output>
      </header>
      <div className="grid grid-cols-2 gap-2">
        {lights.map((on, i) => (
          <button
            key={i}
            role="switch"
            aria-checked={on}
            onClick={() => set((old) => old.map((v, j) => (i === j ? !v : v)))}
            className="flex justify-between items-center bg-slate-100 rounded-lg px-3 py-2"
          >
            <span className={on ? "text-blue-600" : "text-slate-600"}>
              ● {i + 1}
            </span>
            <span
              className={
                "w-8 rounded-full p-1 " + (on ? "bg-blue-500" : "bg-slate-300")
              }
            >
              <i
                style={{ transform: on ? "translateX(12px)" : "none" }}
                className="block size-3 bg-white rounded-full transition-transform"
              />
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
