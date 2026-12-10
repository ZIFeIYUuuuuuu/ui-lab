/* MIT License

Copyright (c) 2023 Jordan-Gilliam

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
 */
import * as React from "react";
export default function Demo() {
  const strips = 36;
  const [shift, setShift] = React.useState(0);
  return (
    <figure
      aria-label="长虹玻璃折射"
      className="relative flex h-44 w-80 overflow-hidden rounded-2xl border border-white shadow-lg"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setShift((e.clientX - r.left) / r.width - 0.5);
      }}
      onPointerLeave={() => setShift(0)}
    >
      {Array.from({ length: strips }, (_, i) => (
        <i
          key={i}
          className="h-full flex-1"
          style={{
            backgroundImage:
              "linear-gradient(90deg,#fff6,transparent 40%,#182e5828),radial-gradient(ellipse at 38% 60%,white 0%,#ebf3ff 19%,#4777df 42%,#163c83 56%,#afcef7 74%,#f3f7ff)",
            backgroundSize: "100% 100%,320px 100%",
            backgroundPosition:
              "0 0," +
              ((-i * 320) / strips +
                Math.sin(i * 0.32 + shift * 3) * 8 +
                shift * 22) +
              "px 0",
          }}
        />
      ))}
    </figure>
  );
}
