/* MIT License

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
import React, { useState } from "react";
import { motion } from "motion/react";
import { Laptop, Smartphone, Globe, Check } from "lucide-react";
const platforms = [
  ["macOS", Laptop],
  ["iOS", Smartphone],
  ["Web", Globe],
];
export default function Downloads() {
  const [hover, show] = useState(false),
    [pinned, pin] = useState(false),
    [chosen, choose] = useState("");
  const [receipt, setReceipt] = useState("");
  function download() {
    const instructions = {
      macOS: "从应用官网获取 macOS 安装包，打开后按提示安装。",
      iOS: "在 App Store 找到对应应用，点获取后按提示安装。",
      Web: "在浏览器打开应用网址，可通过浏览器菜单添加到主屏幕。",
    };
    const file = new Blob([chosen + " 安装说明\n" + instructions[chosen]], {type: "text/plain;charset=utf-8"});
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = "ui-lab-" + chosen.toLowerCase() + "-release.txt";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setReceipt(chosen);
  }
  const open = hover || pinned;
  return (
    <section className="text-center" onPointerLeave={() => show(false)}>
      <div className="relative h-24 w-64" onPointerEnter={() => show(true)}>
        {platforms.map(([name, I], i) => (
          <motion.button
            key={name}
            aria-label={name}
            onClick={() => {
              if (!open) {
                pin(true);
                return;
              }
              choose(name);
              setReceipt("");
              pin(false);
              show(false);
            }}
            animate={{
              x: (i - 1) * (open ? 83 : 21),
              rotate: open ? 0 : (i - 1) * 10,
              y: open ? 0 : Math.abs(i - 1) * 4,
            }}
            style={{ zIndex: i === 1 ? 3 : 1 }}
            className="absolute left-[90px] grid h-20 w-[76px] place-content-center justify-items-center gap-1 rounded-2xl border border-slate-200 bg-white text-sm shadow-md"
          >
            {chosen === name ? (
              <Check className="text-blue-600" />
            ) : (
              <I className="text-blue-600" />
            )}
            {name}
          </motion.button>
        ))}
      </div>
      <button
        aria-expanded={chosen ? undefined : open}
        className="rounded-full bg-blue-50 px-4 py-2 text-sm text-blue-700"
        onClick={() => chosen ? download() : pin(!pinned)}
      >
        {chosen ? chosen + " · 开始下载" : "选择下载平台"}
      </button>
      <div role="status" className="mt-1 text-sm">{receipt && "✓ 已开始下载 " + receipt}</div>
    </section>
  );
}
