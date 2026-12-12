import React, { useId, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Check, Plus } from "lucide-react";
import { cn } from "../../_shared/cn.js";

const editions = [
  {
    name: "标准",
    finish: "冰川白",
    detail: "10 W · 12 小时",
    price: 399,
    shell: "#e8f0fe",
    side: "#a8c7fa",
    mesh: "#669df6",
  },
  {
    name: "专业",
    finish: "晴空蓝",
    detail: "20 W · 18 小时",
    price: 699,
    shell: "#1a73e8",
    side: "#0b57d0",
    mesh: "#041e49",
  },
  {
    name: "旗舰",
    finish: "午夜蓝",
    detail: "40 W · 24 小时",
    price: 1099,
    shell: "#041e49",
    side: "#020f28",
    mesh: "#669df6",
  },
];

function Speaker({ edition, reduce }) {
  const id = useId();
  const fade = { duration: reduce ? 0 : 0.26 };
  return (
    <svg
      viewBox="0 0 156 94"
      className="h-20 max-w-[48%] sm:h-28"
      role="img"
      aria-label={edition.finish + "音箱"}
    >
      <defs>
        <pattern id={id} width="5" height="5" patternUnits="userSpaceOnUse">
          <motion.circle
            cx="2.5"
            cy="2.5"
            r="1.1"
            initial={false}
            animate={{ fill: edition.mesh }}
            transition={fade}
          />
        </pattern>
      </defs>
      <ellipse cx="79" cy="84" rx="65" ry="5" fill="#e8eaed" />
      <motion.rect
        x="26"
        y="9"
        width="110"
        height="73"
        rx="22"
        initial={false}
        animate={{ fill: edition.side }}
        transition={fade}
      />
      <motion.rect
        x="19"
        y="10"
        width="101"
        height="74"
        rx="22"
        initial={false}
        animate={{ fill: edition.shell }}
        transition={fade}
      />
      <rect x="25" y="16" width="89" height="62" rx="17" fill={"url(#" + id + ")"} />
      <motion.circle
        cx="70"
        cy="47"
        r="14"
        initial={false}
        animate={{ fill: edition.shell }}
        transition={fade}
      />
      <path
        d="M64 50L69 42L75 50M68 50L72 45"
        stroke="white"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <path d="M127 33V41m-3-4h6m-6 17h6" stroke="white" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function Price({ amount, reduce }) {
  const digits = String(amount).split("");
  return (
    <output
      aria-label={"价格 " + amount + " 元"}
      className="flex items-center text-[26px] leading-8 tabular-nums"
    >
      <span aria-hidden className="mr-0.5 text-lg">
        ¥
      </span>
      <span aria-hidden className="flex h-8 overflow-hidden">
        {digits.map((digit, place) => (
          <motion.span
            key={digits.length - place}
            initial={false}
            animate={{ y: -Number(digit) * 32 }}
            transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 190, damping: 26 }}
          >
            {Array.from({ length: 10 }, (_, i) => (
              <span key={i} className="block h-8 leading-8">
                {i}
              </span>
            ))}
          </motion.span>
        ))}
      </span>
    </output>
  );
}

export function IndieSpecPricingSwitcher({ options, selected, onSelect, saved, onSavedChange, product }) {
  const group = useId();
  const reduce = useReducedMotion();
  const edition = options[selected];
  const added = saved.includes(edition.name);

  function toggle() {
    onSavedChange(added ? saved.filter((name) => name !== edition.name) : [...saved, edition.name]);
  }

  return (
    <section className="grid w-full max-w-[410px] gap-3 rounded-3xl border border-[#dadce0] bg-white p-4 text-[#202124] sm:gap-5 sm:p-6">
      <div className="flex items-center justify-evenly gap-2">
        <Speaker edition={edition} reduce={reduce} />
        <div>
          <h2 className="text-lg sm:text-xl">{product}</h2>
          <motion.p
            key={edition.name}
            initial={reduce ? false : { y: 3, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.16 }}
            className="mt-1 text-[13px] leading-5 text-[#5f6368] sm:text-sm"
          >
            {edition.finish}
            <br />
            {edition.detail}
          </motion.p>
        </div>
      </div>
      <fieldset className="flex gap-1 rounded-full bg-[#f8f9fa] p-1">
        <legend className="sr-only">选择规格</legend>
        {options.map(({ name }, i) => (
          <label
            key={name}
            className={cn(
              "relative flex-1 cursor-pointer rounded-full py-1.5 text-center text-sm has-focus-visible:outline-2 has-focus-visible:outline-[#1a73e8]",
              selected === i ? "text-[#041e49]" : "text-[#5f6368] hover:bg-[#e8eaed]",
            )}
          >
            <input
              type="radio"
              className="sr-only"
              name={group}
              checked={selected === i}
              onChange={() => onSelect(i)}
              value={name}
            />
            {selected === i && (
              <motion.span
                layoutId={reduce ? undefined : group + "-spec"}
                transition={{ type: "spring", stiffness: 390, damping: 34 }}
                className="absolute inset-0 rounded-full bg-[#d3e3fd]"
              />
            )}
            <span className="relative">{name}</span>
          </label>
        ))}
      </fieldset>
      <footer className="flex items-center justify-between px-1">
        <Price amount={edition.price} reduce={reduce} />
        <button
          type="button"
          onClick={toggle}
          aria-pressed={added}
          className={cn(
            "flex h-10 min-w-28 cursor-pointer items-center justify-center gap-1.5 rounded-full px-4 text-sm focus-visible:outline-offset-2 focus-visible:outline-[#1a73e8]",
            added
              ? "bg-[#e8f0fe] text-[#041e49] hover:bg-[#d3e3fd]"
              : "bg-[#1a73e8] text-white hover:bg-[#1765cc]",
          )}
        >
          {added ? (
            <>
              <Check size={17} aria-hidden />
              已加入
            </>
          ) : (
            <>
              <Plus size={17} aria-hidden />
              加入清单
            </>
          )}
        </button>
      </footer>
    </section>
  );
}

export default function Demo() {
  const [selected, setSelected] = useState(1);
  const [saved, setSaved] = useState([]);
  return (
    <IndieSpecPricingSwitcher
      product="Arc 随行音箱"
      options={editions}
      selected={selected}
      onSelect={setSelected}
      saved={saved}
      onSavedChange={setSaved}
    />
  );
}
