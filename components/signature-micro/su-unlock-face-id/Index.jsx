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
import { cn } from "../../_shared/cn.js";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
const DEFAULT_SIZE = 128;
const DEFAULT_SCAN_DURATION = 1800;
const DEFAULT_ERROR_MESSAGE = "Face not recognized. Try again.";
const EASE_OUT = [0.23, 1, 0.32, 1];
const EASE_IN_OUT = [0.645, 0.045, 0.355, 1];
const INSTANT = { duration: 0 };
const CHECK_SPRING = { bounce: 0.28, duration: 0.4, type: "spring" };
const GLYPH_SPRING = { bounce: 0.1, duration: 0.25, type: "spring" };
const BRACKET_DRAW = 0.4;
const BRACKET_STAGGER = 0.07;
const FACE_DELAY = 0.26;
const FACE_DRAW = 0.42;
const FACE_STAGGER = 0.07;
const SCAN_SWEEP = 1.5;
const SHAKE_DURATION = 0.4;
const CONTENT_REVEAL = 0.4;
const SHAKE_KEYFRAMES = [0, -7, 7, -5, 5, -2, 0];
const VIEWBOX = 100;
const STROKE_WIDTH = 4;
const CHECK_STROKE_WIDTH = 5;
const BRACKET_PATHS = [
  "M8 34 L8 28 A20 20 0 0 1 28 8 L34 8",
  "M66 8 L72 8 A20 20 0 0 1 92 28 L92 34",
  "M92 66 L92 72 A20 20 0 0 1 72 92 L66 92",
  "M34 92 L28 92 A20 20 0 0 1 8 72 L8 66",
];
const FACE_PATHS = [
  "M36 38 L36 47",
  "M64 38 L64 47",
  "M50 38 L50 54 Q50 57.5 53.5 57.5 L56 57.5",
  "M36 61 L36 66 Q50 73 64 66 L64 61",
];
const CHECK_PATH = "M30 52 L44 66 L72 34";
const SCAN_CLIP = { height: 84, rx: 22, width: 84, x: 8, y: 8 };
const SCAN_BAND_HEIGHT = 18;
const SCAN_TRAVEL = 34;
const STATUS_MESSAGES = {
  idle: "点击扫描 Face ID",
  scanning: "正在扫描…",
  success: "已解锁",
};
const STROKE_BY_STATUS = {
  error: "var(--destructive)",
  idle: "currentColor",
  scanning: "currentColor",
  success: "#379cea",
};
const FaceGlyph = ({ canAnimate, clipId, gradientId, isScanning, stroke }) => (
  <motion.g
    animate={{ opacity: 1, scale: 1 }}
    exit={
      canAnimate
        ? { opacity: 0, scale: 0.82 }
        : { opacity: 0, transition: INSTANT }
    }
    initial={
      canAnimate ? { opacity: 0, scale: 0.94 } : { opacity: 1, scale: 1 }
    }
    style={{ transformOrigin: "50px 50px" }}
    transition={canAnimate ? GLYPH_SPRING : INSTANT}
  >
    {BRACKET_PATHS.map((path, index) => (
      <motion.path
        animate={{ pathLength: 1 }}
        d={path}
        fill="none"
        initial={canAnimate ? { pathLength: 0 } : { pathLength: 1 }}
        key={path}
        stroke={stroke}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={STROKE_WIDTH}
        transition={
          canAnimate
            ? {
                delay: index * BRACKET_STAGGER,
                duration: BRACKET_DRAW,
                ease: EASE_OUT,
              }
            : INSTANT
        }
      />
    ))}

    {FACE_PATHS.map((path, index) => (
      <motion.path
        animate={{ pathLength: 1 }}
        d={path}
        fill="none"
        initial={canAnimate ? { pathLength: 0 } : { pathLength: 1 }}
        key={path}
        stroke={stroke}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={STROKE_WIDTH}
        transition={
          canAnimate
            ? {
                delay: FACE_DELAY + index * FACE_STAGGER,
                duration: FACE_DRAW,
                ease: EASE_OUT,
              }
            : INSTANT
        }
      />
    ))}

    {isScanning && canAnimate ? (
      <g clipPath={`url(#${clipId})`}>
        <motion.g
          animate={{ y: SCAN_TRAVEL }}
          initial={{ y: -SCAN_TRAVEL }}
          transition={{
            duration: SCAN_SWEEP,
            ease: EASE_IN_OUT,
            repeat: Number.POSITIVE_INFINITY,
            repeatType: "reverse",
          }}
        >
          <rect
            fill={`url(#${gradientId})`}
            height={SCAN_BAND_HEIGHT}
            width={SCAN_CLIP.width}
            x={SCAN_CLIP.x}
            y={50 - SCAN_BAND_HEIGHT / 2}
          />
          <line
            opacity={0.9}
            stroke="#379cea"
            strokeLinecap="round"
            strokeWidth={1.5}
            x1={SCAN_CLIP.x + 2}
            x2={SCAN_CLIP.x + SCAN_CLIP.width - 2}
            y1={50 + SCAN_BAND_HEIGHT / 2}
            y2={50 + SCAN_BAND_HEIGHT / 2}
          />
        </motion.g>
      </g>
    ) : null}
  </motion.g>
);
const CheckGlyph = ({ canAnimate }) => (
  <motion.g
    animate={{ opacity: 1, scale: 1 }}
    initial={canAnimate ? { opacity: 0, scale: 0.6 } : { opacity: 1, scale: 1 }}
    style={{ transformOrigin: "50px 50px" }}
    transition={canAnimate ? CHECK_SPRING : INSTANT}
  >
    <motion.path
      animate={{ pathLength: 1 }}
      d={CHECK_PATH}
      fill="none"
      initial={canAnimate ? { pathLength: 0 } : { pathLength: 1 }}
      stroke="#379cea"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={CHECK_STROKE_WIDTH}
      transition={canAnimate ? CHECK_SPRING : INSTANT}
    />
  </motion.g>
);
const UnlockFaceId = ({
  children,
  className,
  errorMessage = DEFAULT_ERROR_MESSAGE,
  label = "Scan to unlock",
  onComplete,
  onScan,
  scanDuration = DEFAULT_SCAN_DURATION,
  size = DEFAULT_SIZE,
  status: controlledStatus,
}) => {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const canAnimate = !shouldReduceMotion;
  const isControlled = controlledStatus !== void 0;
  const [internalStatus, setInternalStatus] = useState("idle");
  const status = isControlled ? controlledStatus : internalStatus;
  const timeoutRef = useRef(null);
  const reactId = useId();
  const uid = reactId.replace(/:/g, "");
  const statusMessageId = `unlock-face-id-status-${uid}`;
  const clipId = `unlock-face-id-clip-${uid}`;
  const gradientId = `unlock-face-id-gradient-${uid}`;
  useEffect(
    () => () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    },
    [],
  );
  const beginScan = useCallback(() => {
    onScan?.();
    if (isControlled) {
      return;
    }
    setInternalStatus("scanning");
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = setTimeout(() => {
      setInternalStatus("success");
      onComplete?.();
    }, scanDuration);
  }, [isControlled, onComplete, onScan, scanDuration]);
  const handleTriggerClick = useCallback(() => {
    if (status === "error") {
      onScan?.();
      if (!isControlled) {
        setInternalStatus("idle");
      }
      return;
    }
    if (status === "idle") {
      beginScan();
    }
  }, [beginScan, isControlled, onScan, status]);
  const isBusy = status === "scanning";
  const isUnlocked = status === "success";
  const statusMessage =
    status === "error" ? errorMessage : STATUS_MESSAGES[status];
  return (
    <div className={cn("flex w-full flex-col items-center gap-4", className)}>
      <button
        aria-busy={isBusy}
        aria-describedby={statusMessageId}
        aria-label={label}
        className="relative flex shrink-0 cursor-pointer items-center justify-center rounded-3xl text-foreground outline-none transition-transform duration-150 ease-out focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background active:scale-[0.97] disabled:cursor-default disabled:active:scale-100 motion-reduce:transition-none motion-reduce:active:scale-100"
        disabled={isBusy || isUnlocked}
        onClick={handleTriggerClick}
        style={{ height: size, width: size }}
        type="button"
      >
        <motion.svg
          animate={{
            x: status === "error" && canAnimate ? SHAKE_KEYFRAMES : 0,
          }}
          aria-hidden="true"
          className="h-full w-full overflow-visible"
          transition={
            canAnimate
              ? { duration: SHAKE_DURATION, ease: EASE_IN_OUT }
              : INSTANT
          }
          viewBox={`0 0 ${VIEWBOX} ${VIEWBOX}`}
        >
          <defs>
            <clipPath id={clipId}>
              <rect
                height={SCAN_CLIP.height}
                rx={SCAN_CLIP.rx}
                width={SCAN_CLIP.width}
                x={SCAN_CLIP.x}
                y={SCAN_CLIP.y}
              />
            </clipPath>
            <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#379cea" stopOpacity={0} />
              <stop offset="100%" stopColor="#379cea" stopOpacity={0.45} />
            </linearGradient>
          </defs>

          <AnimatePresence mode="wait">
            {isUnlocked ? (
              <CheckGlyph canAnimate={canAnimate} key="check" />
            ) : (
              <FaceGlyph
                canAnimate={canAnimate}
                clipId={clipId}
                gradientId={gradientId}
                isScanning={isBusy}
                key="face"
                stroke={STROKE_BY_STATUS[status]}
              />
            )}
          </AnimatePresence>
        </motion.svg>
      </button>

      <p
        aria-live="polite"
        className={cn(
          "text-center font-medium text-sm transition-colors duration-200",
          status === "error" && "text-destructive",
          status === "success" && "text-green",
          (status === "idle" || status === "scanning") &&
            "text-muted-foreground",
        )}
        id={statusMessageId}
        role="status"
      >
        {statusMessage}
      </p>

      {children ? (
        <motion.div
          animate={{
            filter: isUnlocked ? "blur(0px)" : "blur(9px)",
            opacity: isUnlocked ? 1 : 0.5,
          }}
          className={cn("w-full", isUnlocked ? "" : "pointer-events-none")}
          initial={false}
          transition={
            canAnimate ? { duration: CONTENT_REVEAL, ease: EASE_OUT } : INSTANT
          }
        >
          {children}
        </motion.div>
      ) : null}
    </div>
  );
};
function Demo() {
  const [key, set] = React.useState(0),
    [done, finish] = React.useState(false);
  return (
    <section className="grid justify-items-center gap-3">
      <UnlockFaceId key={key} size={88} onComplete={() => finish(true)} />
      {done && (
        <button
          onClick={() => {
            set(key + 1);
            finish(false);
          }}
        >
          重新锁定
        </button>
      )}
    </section>
  );
}
export { Demo as default };
