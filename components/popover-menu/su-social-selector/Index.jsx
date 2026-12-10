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
import React, { useState, useRef, useEffect } from "react";
import { motion } from "motion/react";
import { Share2, Mail, MessageCircle, Send, Link } from "lucide-react";
const channels = [
  ["邮件", Mail],
  ["微信", MessageCircle],
  ["Telegram", Send],
  ["链接", Link],
];
export default function Share() {
  const [open, set] = useState(false),
    [receipt, report] = useState("");
  async function copy(name) {
    try {
      await navigator.clipboard.writeText(location.href);
      report(name + " · 已复制分享链接");
      set(false);
    } catch {
      report("未能复制，请检查剪贴板权限");
    }
  }
  return (
    <section className="relative text-center">
      <motion.div
        layout
        className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white p-2 shadow-sm"
      >
        <button
          aria-expanded={open}
          onClick={() => {
            set(!open);
            report("");
          }}
          className="flex items-center gap-2 rounded-full bg-blue-600 px-4 py-2 text-white"
        >
          <Share2 size={16} />
          分享
        </button>
        {open &&
          channels.map(([name, I]) => (
            <motion.button
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              key={name}
              aria-label={name}
              onClick={() => copy(name)}
              className="rounded-full bg-blue-50 p-2 text-blue-700"
            >
              <I size={18} />
            </motion.button>
          ))}
      </motion.div>
      <p
        role="status"
        className="absolute top-full left-1/2 mt-3 -translate-x-1/2 whitespace-nowrap text-sm text-blue-700"
      >
        {receipt}
      </p>
    </section>
  );
}
