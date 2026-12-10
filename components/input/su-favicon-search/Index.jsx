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
import { Search, GitBranch, Code, Globe } from "lucide-react";
const sites = [
  ["GitHub", "github.com", GitBranch],
  ["MDN", "developer.mozilla.org", Code],
  ["Wikipedia", "wikipedia.org", Globe],
];
export default function SearchSites() {
  const [query, set] = useState("");
  const matches = sites.filter(([name, url]) =>
    (name + " " + url).toLowerCase().includes(query.trim().toLowerCase()),
  );
  const Icon = query && matches.length ? matches[0][2] : Search;
  return (
    <section className="w-72 max-w-full">
      <label className="flex items-center gap-3 rounded-full border border-slate-200 bg-white p-2 shadow-sm">
        <motion.span
          key={Icon.displayName}
          initial={{ y: 5, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="rounded-full bg-blue-50 p-2 text-blue-600"
        >
          <Icon size={18} />
        </motion.span>
        <input
          aria-label="搜索站点"
          placeholder="搜索站点或域名"
          className="min-w-0 flex-1 outline-none"
          value={query}
          onChange={(e) => set(e.target.value)}
        />
      </label>
      <div className="mt-2 h-28">
        {matches.map(([name, url, I]) => (
          <button
            key={url}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-blue-50"
            onClick={() => set(url)}
          >
            <I size={15} />
            {name}
            <small className="ml-auto text-slate-500">{url}</small>
          </button>
        ))}
        {!matches.length && (
          <p className="p-3 text-sm text-slate-500">没有匹配站点</p>
        )}
      </div>
    </section>
  );
}
