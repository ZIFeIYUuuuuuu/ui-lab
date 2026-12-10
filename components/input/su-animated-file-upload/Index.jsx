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
import { Paperclip, X } from "lucide-react";
export default function Upload() {
  const [file, set] = useState(null),
    [progress, advance] = useState(0);
  useEffect(() => {
    if (!file) return;
    let tick = 0;
    const timer = setInterval(() => {
      tick += 10;
      advance(tick);
      if (tick === 100) clearInterval(timer);
    }, 85);
    return () => clearInterval(timer);
  }, [file]);
  return (
    <section className="w-64 text-center">
      <motion.label
        whileTap={{ scale: 0.97 }}
        className="relative flex cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-dashed border-blue-300 bg-white p-4 text-blue-700"
      >
        <Paperclip size={19} />
        选择文件
        <input
          type="file"
          aria-label="选择文件"
          className="absolute inset-0 w-full cursor-pointer opacity-0"
          onChange={(e) => {
            if (e.target.files[0]) {
              advance(0);
              set(e.target.files[0]);
            }
            e.target.value = "";
          }}
        />
      </motion.label>
      {file && (
        <motion.div
          initial={{ y: 8, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="mt-3 rounded-xl bg-blue-50 px-3 py-2"
        >
          <div className="flex items-center gap-2 text-sm">
            <span className="truncate">{file.name}</span>
            <small className="ml-auto whitespace-nowrap">
              {progress === 100 ? "已附加" : progress + "%"}
            </small>
            <button aria-label="移除文件" onClick={() => set(null)}>
              <X size={16} />
            </button>
          </div>
          <motion.div
            className="mt-2 h-1 rounded-full bg-blue-600"
            animate={{ width: progress + "%" }}
          />
        </motion.div>
      )}
    </section>
  );
}
