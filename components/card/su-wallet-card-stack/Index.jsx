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
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
var cn = (...args) =>
  args
    .flatMap((a) =>
      typeof a === "string" ? [a] : Object.keys(a || {}).filter((k) => a[k]),
    )
    .join(" ");
var STACK_OFFSET_DEFAULT = 13;
var STACK_SCALE_STEP = 0.05;
var MAX_STACK_DEPTH = 3;
var RECEDE_ROTATE_X = 7;
var ACTIVE_LIFT_Z = 36;
var PERSPECTIVE = 1400;
var AVATAR_OVERFLOW_THRESHOLD = 4;
var BLUR_AMOUNT = 6;
var CHAR_STAGGER = 0.018;
var MASK_LENGTH = 6;
var SHEEN_HOME_X = 28;
var SHEEN_HOME_Y = 18;
var PERCENT = 100;
var SPRING_TRANSITION = {
  bounce: 0.1,
  duration: 0.25,
  type: "spring",
};
var LIFT_TRANSITION = {
  bounce: 0.1,
  duration: 0.3,
  type: "spring",
};
var SHEEN_SPRING = { damping: 26, mass: 0.4, stiffness: 140 };
var NOISE_BACKGROUND = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='140' height='140' filter='url(%23n)'/%3E%3C/svg%3E")`;
var DEFAULT_CARD_SURFACE =
  "bg-[linear-gradient(145deg,oklch(0.42_0.02_264),oklch(0.24_0.015_264))]";
var EmvChip = () => {
  const gradientId = useId();
  return (
    <svg
      aria-hidden="true"
      className="h-[26px] w-[34px] shrink-0"
      fill="none"
      viewBox="0 0 34 26"
      xmlns="http://www.w3.org/2000/svg"
    >
      <title>Chip</title>
      <defs>
        <linearGradient id={gradientId} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor="#f4e3ab" />
          <stop offset="45%" stopColor="#c9a544" />
          <stop offset="100%" stopColor="#8f6f22" />
        </linearGradient>
      </defs>
      <rect
        fill={`url(#${gradientId})`}
        height="25"
        rx="4.5"
        stroke="rgba(0,0,0,0.22)"
        width="33"
        x="0.5"
        y="0.5"
      />
      <g stroke="rgba(0,0,0,0.3)" strokeWidth="1">
        <path d="M0 8.5H11" />
        <path d="M0 17.5H11" />
        <path d="M23 8.5H34" />
        <path d="M23 17.5H34" />
        <path d="M11 3.5V22.5" />
        <path d="M23 3.5V22.5" />
        <path d="M11 13H23" />
      </g>
    </svg>
  );
};
var ContactlessGlyph = () => (
  <svg
    aria-hidden="true"
    className="h-[18px] w-[18px] shrink-0 text-white/65"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeWidth="1.7"
    viewBox="0 0 24 24"
    xmlns="http://www.w3.org/2000/svg"
  >
    <title>Contactless</title>
    <path d="M5.5 9.4a5.4 5.4 0 0 1 0 5.2" />
    <path d="M9.2 7a9.4 9.4 0 0 1 0 10" />
    <path d="M12.9 4.7a13.4 13.4 0 0 1 0 14.6" />
  </svg>
);
var NetworkMark = ({ network }) => {
  if (network === "mastercard") {
    return (
      <svg
        aria-hidden="true"
        className="h-6 w-10 shrink-0"
        fill="none"
        viewBox="0 0 40 24"
        xmlns="http://www.w3.org/2000/svg"
      >
        <title>Mastercard</title>
        <circle cx="15" cy="12" fill="#eb001b" r="8.5" />
        <circle cx="25" cy="12" fill="#f79e1b" r="8.5" />
        <path
          d="M20 5.1a8.5 8.5 0 0 0 0 13.8 8.5 8.5 0 0 0 0-13.8Z"
          fill="#ff5f00"
        />
      </svg>
    );
  }
  if (network === "amex") {
    return (
      <span className="rounded-[3px] bg-white/90 px-1.5 py-0.5 font-bold text-[#2e77bc] text-[9px] uppercase tracking-[0.06em]">
        Amex
      </span>
    );
  }
  if (network === "visa") {
    return (
      <span className="font-bold text-[15px] text-white italic leading-none tracking-[-0.02em]">
        VISA
      </span>
    );
  }
  return (
    <svg
      aria-hidden="true"
      className="h-5 w-8 shrink-0 text-white/55"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      viewBox="0 0 32 20"
      xmlns="http://www.w3.org/2000/svg"
    >
      <title>Card network</title>
      <rect height="13" rx="2.5" width="19" x="1" y="3.5" />
      <path d="M1 8h19" />
    </svg>
  );
};
var BalanceDisplay = ({ currency, hidden, shouldReduceMotion, value }) => {
  const formatter = new Intl.NumberFormat(void 0, {
    currency,
    style: "currency",
  });
  const formatted = formatter.format(value);
  const symbol =
    formatter.formatToParts(value).find((part) => part.type === "currency")
      ?.value ?? "";
  const characters = hidden
    ? [
        ...symbol.split(""),
        ...Array.from({ length: MASK_LENGTH }, () => "\u2022"),
      ]
    : formatted.split("");
  return (
    <span
      aria-label={hidden ? "Balance hidden" : formatted}
      className={cn(
        "flex font-semibold text-[26px] text-white tabular-nums leading-none",
        hidden && "text-white/75 tracking-[0.06em]",
      )}
    >
      <AnimatePresence initial={false} mode="popLayout">
        {characters
          .map((char, pos) => ({
            char,
            delay: pos * CHAR_STAGGER,
            id: `${hidden}-${pos}-${char}`,
          }))
          .map(({ char, delay, id }) => (
            <motion.span
              animate={{ filter: "blur(0px)", opacity: 1 }}
              aria-hidden="true"
              exit={
                shouldReduceMotion
                  ? { opacity: 0, transition: { duration: 0 } }
                  : { filter: `blur(${BLUR_AMOUNT}px)`, opacity: 0 }
              }
              initial={
                shouldReduceMotion
                  ? { opacity: 1 }
                  : { filter: `blur(${BLUR_AMOUNT}px)`, opacity: 0 }
              }
              key={id}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : { ...SPRING_TRANSITION, delay }
              }
            >
              {char}
            </motion.span>
          ))}
      </AnimatePresence>
    </span>
  );
};
var AccountCard = ({
  account,
  buttonRef,
  hidden,
  isActive,
  onSelect,
  rank,
  shouldReduceMotion,
  stackOffset,
  zIndex,
}) => {
  const pointerX = useMotionValue(SHEEN_HOME_X);
  const pointerY = useMotionValue(SHEEN_HOME_Y);
  const sheenX = useSpring(pointerX, SHEEN_SPRING);
  const sheenY = useSpring(pointerY, SHEEN_SPRING);
  const sheen = useMotionTemplate`radial-gradient(120% 90% at ${sheenX}% ${sheenY}%, rgba(255,255,255,0.30), rgba(255,255,255,0.06) 45%, transparent 72%)`;
  const isHoverCapableRef = useRef(false);
  useEffect(() => {
    const mediaQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    isHoverCapableRef.current = mediaQuery.matches;
    const handleChange = (event) => {
      isHoverCapableRef.current = event.matches;
    };
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);
  const handlePointerMove = (event) => {
    if (!isHoverCapableRef.current || shouldReduceMotion) {
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    pointerX.set(((event.clientX - rect.left) / rect.width) * PERCENT);
    pointerY.set(((event.clientY - rect.top) / rect.height) * PERCENT);
  };
  const handlePointerLeave = () => {
    pointerX.set(SHEEN_HOME_X);
    pointerY.set(SHEEN_HOME_Y);
  };
  const network = account.network ?? "generic";
  return (
    <motion.div
      animate={
        shouldReduceMotion
          ? { rotateX: 0, scale: 1, y: 0, z: 0 }
          : {
              rotateX: isActive ? 0 : RECEDE_ROTATE_X,
              scale: 1 - rank * STACK_SCALE_STEP,
              y: rank * stackOffset,
              z: isActive ? ACTIVE_LIFT_Z : 0,
            }
      }
      className="col-start-1 row-start-1"
      initial={false}
      role="presentation"
      style={{ transformStyle: "preserve-3d", zIndex }}
      transition={shouldReduceMotion ? { duration: 0 } : LIFT_TRANSITION}
    >
      <button
        aria-selected={isActive}
        className={cn(
          "relative block aspect-[1.586] w-full cursor-pointer overflow-hidden rounded-[16px] text-left outline-none ring-offset-2 ring-offset-background focus-visible:ring-2 focus-visible:ring-ring",
          account.gradient ?? DEFAULT_CARD_SURFACE,
          isActive
            ? "shadow-[0_2px_4px_rgba(0,0,0,0.10),0_14px_28px_-10px_rgba(0,0,0,0.34),0_34px_60px_-24px_rgba(0,0,0,0.40)]"
            : "shadow-[0_1px_2px_rgba(0,0,0,0.10),0_10px_20px_-10px_rgba(0,0,0,0.28)]",
        )}
        onClick={onSelect}
        onPointerLeave={handlePointerLeave}
        onPointerMove={handlePointerMove}
        ref={buttonRef}
        role="option"
        tabIndex={isActive ? 0 : -1}
        type="button"
      >
        {/* Printed grain. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.14] mix-blend-overlay"
          style={{ backgroundImage: NOISE_BACKGROUND }}
        />
        {/* Specular highlight that tracks the pointer. */}
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 mix-blend-soft-light"
          style={{ backgroundImage: sheen }}
        />
        {/* Bright top edge — light catching the card's lip. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[16px] ring-1 ring-white/12 ring-inset"
        />

        <span className="relative flex h-full w-full flex-col justify-between p-5">
          <span className="flex items-start justify-between gap-3">
            <span className="flex items-center gap-2.5">
              <EmvChip />
              <ContactlessGlyph />
            </span>
            <span className="font-medium text-[11px] text-white/70 tracking-[0.02em]">
              {account.label}
            </span>
          </span>

          <span className="block">
            <BalanceDisplay
              currency={account.currency}
              hidden={hidden}
              shouldReduceMotion={shouldReduceMotion}
              value={account.balance}
            />
          </span>

          <span className="block font-medium text-[15px] text-white/85 tabular-nums tracking-[0.14em]">
            &bull;&bull;&bull;&bull; &bull;&bull;&bull;&bull;
            &bull;&bull;&bull;&bull;{" "}
            {account.last4 ?? "\u2022\u2022\u2022\u2022"}
          </span>

          <span className="flex items-end justify-between gap-3">
            <span className="flex min-w-0 items-end gap-5">
              <span className="block min-w-0">
                <span className="block text-[8px] text-white/45 uppercase tracking-[0.14em]">
                  Card holder
                </span>
                <span className="block truncate font-medium text-[12px] text-white/90 uppercase tracking-[0.05em]">
                  {account.holder ?? "\u2014"}
                </span>
              </span>
              <span className="block shrink-0">
                <span className="block text-[8px] text-white/45 uppercase tracking-[0.14em]">
                  Valid thru
                </span>
                <span className="block font-medium text-[12px] text-white/90 tabular-nums tracking-[0.05em]">
                  {account.expiry ?? "\u2014\u2014/\u2014\u2014"}
                </span>
              </span>
            </span>
            <NetworkMark network={network} />
          </span>
        </span>
      </button>
    </motion.div>
  );
};
function WalletCard({
  accounts,
  actions,
  activeId: controlledActiveId,
  className,
  hidden: controlledHidden,
  members = [],
  onActiveChange,
  onHiddenChange,
  stackOffset = STACK_OFFSET_DEFAULT,
}) {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const [internalActiveId, setInternalActiveId] = useState(accounts[0]?.id);
  const [internalHidden, setInternalHidden] = useState(false);
  const [overflowOpen, setOverflowOpen] = useState(false);
  const optionRefs = useRef([]);
  const activeId = controlledActiveId ?? internalActiveId;
  const hidden = controlledHidden ?? internalHidden;
  const setActiveId = (id) => {
    setInternalActiveId(id);
    onActiveChange?.(id);
  };
  const setHidden = (next) => {
    setInternalHidden(next);
    onHiddenChange?.(next);
  };
  const activeIndex = accounts.findIndex((account) => account.id === activeId);
  const handleKeyDown = (event) => {
    if (accounts.length === 0) {
      return;
    }
    let nextIndex = activeIndex;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      nextIndex = (activeIndex + 1 + accounts.length) % accounts.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      nextIndex = (activeIndex - 1 + accounts.length) % accounts.length;
    } else {
      return;
    }
    const next = accounts[nextIndex];
    if (next) {
      setActiveId(next.id);
      optionRefs.current[nextIndex]?.focus();
    }
  };
  let rankCounter = 0;
  const visibleMembers = members.slice(0, AVATAR_OVERFLOW_THRESHOLD);
  const overflowMembers = members.slice(AVATAR_OVERFLOW_THRESHOLD);
  return (
    <div className={cn("flex flex-col gap-5", className)}>
      <div
        aria-label="Cards"
        className="relative grid"
        onKeyDown={handleKeyDown}
        role="listbox"
        style={{
          marginBottom: MAX_STACK_DEPTH * stackOffset,
          perspective: shouldReduceMotion ? void 0 : PERSPECTIVE,
          transformStyle: "preserve-3d",
        }}
      >
        {accounts.map((account, index) => {
          const isActive = account.id === activeId;
          const rank = isActive ? 0 : ++rankCounter;
          const cappedRank = Math.min(rank, MAX_STACK_DEPTH);
          return (
            <AccountCard
              account={account}
              buttonRef={(node) => {
                optionRefs.current[index] = node;
              }}
              hidden={hidden}
              isActive={isActive}
              key={account.id}
              onSelect={() => setActiveId(account.id)}
              rank={cappedRank}
              shouldReduceMotion={shouldReduceMotion}
              stackOffset={stackOffset}
              zIndex={accounts.length - rank}
            />
          );
        })}
      </div>
    </div>
  );
}

function Demo() {
  return (
    <WalletCard
      className="w-[276px]"
      stackOffset={16}
      accounts={["Everyday", "Travel", "Reserve"].map((label, i) => ({
        label,
        id: label,
        network: i === 1 ? "mastercard" : "visa",
        balance: [4320, 1820, 9600][i],
        currency: "USD",
        holder: "Mina Chen",
        last4: ["4128", "2086", "7792"][i],
        gradient: ["bg-indigo-700", "bg-sky-700", "bg-slate-800"][i],
      }))}
    />
  );
}
export { Demo as default };
