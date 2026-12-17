import React, { useState } from "react";
import { motion, MotionConfig, animate } from "motion/react";
import "./style.css";
export default function Demo() {
  return (
    <MotionConfig reducedMotion="user">
      <Scene />
    </MotionConfig>
  );
}
function Scene() {
  const [q, type] = useState("42 km to miles");
  function solve(input) {
    let s = input
      .toLowerCase()
      .trim()
      .replace(/plus/g, "+")
      .replace(/minus/g, "-")
      .replace(/times/g, "*")
      .replace(/divided by/g, "/");
    let match = s.match(
      /^([\d.]+)\s*([a-z]+)\s+(?:in|to)\s+([a-z]+)(?:\s*@\s*([\d.]+))?$/,
    );
    if (match) {
      let [, v, a, b, rate] = match;
      for (let units of [
        { km: 1000, m: 1, cm: 0.01, mi: 1609.344, miles: 1609.344, ft: 0.3048 },
        { kg: 1000, g: 1, lb: 453.59237 },
        { h: 3600, min: 60, s: 1 },
      ]) {
        if (Object.hasOwn(units, a) && Object.hasOwn(units, b))
          return format((v * units[a]) / units[b]) + " " + b;
      }
      if (a.length === 3 && b.length === 3)
        return rate ? format(v * rate) + " " + b.toUpperCase() : "Add @ rate";
      throw Error();
    }
    let t = s.replace(/\s/g, "").match(/[\d.]+|./g) || [],
      i = 0;
    function atom() {
      if (t[i] === "-") {
        i++;
        return -atom();
      }
      if (t[i] === "(") {
        i++;
        let v = sum();
        if (t[i++] !== ")") throw Error();
        return v;
      }
      return Number(t[i++]);
    }
    function product() {
      let v = atom();
      while (["*", "/"].includes(t[i]))
        v = t[i++] === "*" ? v * atom() : v / atom();
      return v;
    }
    function sum() {
      let v = product();
      while (["+", "-"].includes(t[i]))
        v = t[i++] === "+" ? v + product() : v - product();
      return v;
    }
    let v = sum();
    if (i !== t.length) throw Error();
    return format(v);
  }
  function format(v) {
    if (!Number.isFinite(v)) throw Error();
    return v.toLocaleString("en-US", { maximumFractionDigits: 5 });
  }
  let result;
  try {
    result = solve(q);
  } catch {
    result = "…";
  }
  return (
    <main className="panel">
      <label className="row">
        ⌕{" "}
        <input
          value={q}
          onChange={(e) => type(e.target.value)}
          aria-label="Calculate"
        />
      </label>
      <small>RESULT</small>
      <motion.h1 key={result} initial={{ y: 7 }} animate={{ y: 0 }}>
        {result}
      </motion.h1>
      <button onClick={() => type("50 usd to eur @ 0.9")}>Custom rate ↗</button>
      　<button onClick={() => type("12 times (7 + 2)")}>Math ↗</button>
    </main>
  );
}
