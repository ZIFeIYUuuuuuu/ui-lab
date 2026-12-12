import React from "react";
/*MIT License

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
// adapt:@repo/smoothui-utils
import clsx from "clsx";
import { twMerge } from "tailwind-merge";
var cn = (...args) => twMerge(clsx(args));

// SmoothUI/image-generation-panel/index.tsx
import {
  AlertCircle,
  Check,
  Download,
  Image as ImageIcon,
  Shuffle,
  Sparkles,
} from "lucide-react";
import {
  AnimatePresence as AnimatePresence2,
  motion as motion3,
  useReducedMotion as useReducedMotion3,
} from "motion/react";
import { useId, useState as useState5 } from "react";

// ../../../../private/tmp/os-sources/smoothui/packages/smoothui/lib/animation.ts
import { useEffect, useState } from "react";
var EASE_OUT = [0.23, 1, 0.32, 1];
var DURATION = {
  complex: 0.4,
  default: 0.25,
  fast: 0.15,
  slow: 0.3,
};
var PRESS_TRANSITION = {
  duration: DURATION.fast,
  ease: EASE_OUT,
};
var EASE_LINEAR = [0, 0, 1, 1];

// SmoothUI/ai-loader/index.tsx
import { motion, useAnimationFrame, useReducedMotion } from "motion/react";
import { useRef, useState as useState2 } from "react";
var AI_LOADER_CYCLE_SECONDS = 1.2;
var DOT_COUNT = 3;
var GRID_SIZE = 3;
var GRID_CELLS = GRID_SIZE * GRID_SIZE;
var GRID_DELAYS = [0, 1, 2, 1, 2, 3, 2, 3, 4];
var EASE_IN_OUT = [0.645, 0.045, 0.355, 1];
var MS_PER_SECOND = 1e3;
var ELAPSED_DECIMALS = 1;
var Dots = ({ reduced }) => (
  <span className="flex items-center gap-1">
    {Array.from({ length: DOT_COUNT }, (_, index) => (
      <motion.span
        animate={reduced ? { opacity: 0.5 } : { opacity: [0.25, 1, 0.25] }}
        className="size-1.5 rounded-full bg-current"
        key={index}
        transition={
          reduced
            ? { duration: 0 }
            : {
                delay: (index * AI_LOADER_CYCLE_SECONDS) / (DOT_COUNT * 2),
                duration: AI_LOADER_CYCLE_SECONDS,
                ease: EASE_IN_OUT,
                repeat: Number.POSITIVE_INFINITY,
              }
        }
      />
    ))}
  </span>
);
var Bar = ({ reduced }) => (
  <span className="relative block h-1 w-24 overflow-hidden rounded-full bg-current/15">
    {/* A sweep, not a percentage. Faking determinate progress for an unknown
     wait is the one thing a loader must never do. */}
    <motion.span
      animate={reduced ? { x: "0%" } : { x: ["-100%", "200%"] }}
      className="absolute inset-y-0 w-1/3 rounded-full bg-current"
      transition={
        reduced
          ? { duration: 0 }
          : {
              duration: AI_LOADER_CYCLE_SECONDS * 1.4,
              ease: EASE_IN_OUT,
              repeat: Number.POSITIVE_INFINITY,
            }
      }
    />
  </span>
);
var Grid = ({ reduced }) => (
  <span className="grid grid-cols-3 gap-0.5">
    {Array.from({ length: GRID_CELLS }, (_, index) => (
      <motion.span
        animate={reduced ? { opacity: 0.45 } : { opacity: [0.2, 1, 0.2] }}
        className="size-1.5 rounded-[2px] bg-current"
        key={index}
        transition={
          reduced
            ? { duration: 0 }
            : {
                delay:
                  ((GRID_DELAYS[index] ?? 0) * AI_LOADER_CYCLE_SECONDS) / 8,
                duration: AI_LOADER_CYCLE_SECONDS,
                ease: EASE_IN_OUT,
                repeat: Number.POSITIVE_INFINITY,
              }
        }
      />
    ))}
  </span>
);
var Elapsed = () => {
  const startRef = useRef(null);
  const [seconds, setSeconds] = useState2(0);
  useAnimationFrame((time) => {
    const start = startRef.current ?? time;
    startRef.current = start;
    const next = (time - start) / MS_PER_SECOND;
    setSeconds((current) =>
      next.toFixed(ELAPSED_DECIMALS) === current.toFixed(ELAPSED_DECIMALS)
        ? current
        : next,
    );
  });
  return (
    <span className="tabular-nums opacity-60">
      {seconds.toFixed(ELAPSED_DECIMALS)}s
    </span>
  );
};
var AILoader = ({
  className,
  label,
  showElapsed = false,
  variant = "dots",
}) => {
  const reduced = Boolean(useReducedMotion());
  return (
    <span
      aria-live="polite"
      className={cn(
        "inline-flex items-center gap-2 text-muted-foreground text-sm",
        className,
      )}
      role="status"
    >
      {label ? <span>{label}</span> : null}
      {variant === "dots" && <Dots reduced={reduced} />}
      {variant === "bar" && <Bar reduced={reduced} />}
      {variant === "grid" && <Grid reduced={reduced} />}
      {showElapsed ? <Elapsed /> : null}
      <span className="sr-only">{label ?? "Loading"}</span>
    </span>
  );
};
var Ai_loader_default = AILoader;

// adapt:@repo/smoothui/components/smooth-button
function Button({ variant, color, size, loading, children, ...props }) {
  return <button {...props}>{children}</button>;
}

// SmoothUI/ai-prompt-input/index.tsx
import { ArrowUp, Paperclip, Square, X } from "lucide-react";
import {
  AnimatePresence,
  motion as motion2,
  useReducedMotion as useReducedMotion2,
} from "motion/react";
import {
  useCallback as useCallback2,
  useLayoutEffect,
  useRef as useRef3,
  useState as useState4,
} from "react";

// SmoothUI/ai-core/index.tsx
import {
  useAnimationFrame as useAnimationFrame2,
  useMotionValue,
} from "motion/react";
import {
  useCallback,
  useEffect as useEffect2,
  useRef as useRef2,
  useState as useState3,
} from "react";
var AI_STATE_MOTION = {
  done: {
    accent: "success",
    glow: 0.7,
    hueRotate: 0,
    intensity: 0.4,
    motif: "ping",
    pulseSeconds: 0.65,
    reactivity: 0,
    saturation: 1,
    scale: 1.1,
    speed: 0.8,
    // The field settles almost flat — stillness is what reads as "finished".
    tumble: 0.02,
    turbulence: 0.08,
  },
  error: {
    accent: "danger",
    glow: 0.25,
    hueRotate: 0,
    intensity: 0.5,
    motif: "fault",
    pulseSeconds: 0.9,
    reactivity: 0,
    saturation: 0.3,
    scale: 0.96,
    speed: 1,
    // Tumble stalls while turbulence stays mid: the surface twitches in place
    // instead of flowing, which is what a fault feels like.
    tumble: 0,
    turbulence: 0.55,
  },
  idle: {
    accent: null,
    glow: 0.15,
    hueRotate: 0,
    intensity: 0.3,
    motif: "breathe",
    pulseSeconds: 4.5,
    reactivity: 0,
    saturation: 0.75,
    scale: 0.94,
    speed: 0.6,
    tumble: 0.012,
    turbulence: 0.14,
  },
  listening: {
    accent: null,
    glow: 0.6,
    hueRotate: 0,
    intensity: 0.75,
    motif: "receive",
    pulseSeconds: 1.6,
    reactivity: 1,
    saturation: 1.05,
    scale: 1.06,
    speed: 1,
    tumble: 0.03,
    turbulence: 0.42,
  },
  streaming: {
    accent: null,
    glow: 0.45,
    hueRotate: -10,
    intensity: 0.6,
    motif: "pulse",
    pulseSeconds: 1.25,
    reactivity: 0.6,
    saturation: 1,
    scale: 1.02,
    speed: 1.4,
    tumble: 0.06,
    turbulence: 0.5,
  },
  thinking: {
    accent: null,
    glow: 0.35,
    hueRotate: 18,
    intensity: 1,
    motif: "scan",
    pulseSeconds: 1.1,
    reactivity: 0.15,
    saturation: 1,
    scale: 1,
    speed: 2.4,
    // High churn, unchanged silhouette: the work is visible without the orb
    // growing and unsettling the layout around it.
    tumble: 0.14,
    turbulence: 0.95,
  },
};
var AI_ACCENT_COLORS = {
  danger: "oklch(63% 0.21 25)",
  success: "oklch(72% 0.17 150)",
};
var getAIStateAccentColor = (state, fallback) => {
  const accent = AI_STATE_MOTION[state ?? "idle"]?.accent;
  return accent ? AI_ACCENT_COLORS[accent] : fallback;
};
var getAIStateMotion = (state) =>
  AI_STATE_MOTION[state ?? "idle"] ?? AI_STATE_MOTION.idle;

// SmoothUI/ai-prompt-input/index.tsx
var SUBMIT_ICON_SIZE = 17;
var STOP_ICON_SIZE = 13;
var MIN_ROWS = 1;
var MAX_ROWS = 8;
var COUNTER_VISIBLE_RATIO = 0.8;
var SPRING_DEFAULT = {
  bounce: 0.1,
  duration: 0.25,
  type: "spring",
};
var SPRING_SNAPPY = {
  bounce: 0,
  duration: 0.2,
  type: "spring",
};
var EASE_OUT2 = [0.23, 1, 0.32, 1];
var ATTACHMENT_STAGGER = 0.035;
var formatSize = (bytes) => {
  const kilobyte = 1024;
  if (bytes < kilobyte) {
    return `${bytes} B`;
  }
  const megabyte = kilobyte * kilobyte;
  if (bytes < megabyte) {
    return `${Math.round(bytes / kilobyte)} KB`;
  }
  return `${(bytes / megabyte).toFixed(1)} MB`;
};
var AIPromptInput = ({
  "aria-label": ariaLabel,
  attachments = [],
  children,
  className,
  disabled = false,
  maxLength,
  onAttach,
  onRemoveAttachment,
  onStop,
  onSubmit,
  onValueChange,
  placeholder = "Ask anything\u2026",
  state = "idle",
  value,
}) => {
  const shouldReduceMotion = useReducedMotion2();
  const stateMotion = getAIStateMotion(state);
  const accentColor = getAIStateAccentColor(state, "transparent");
  const textareaRef = useRef3(null);
  const [internalValue, setInternalValue] = useState4("");
  const [isFocused, setIsFocused] = useState4(false);
  const isControlled = value !== void 0;
  const draft = isControlled ? value : internalValue;
  const isStreaming = state === "streaming";
  const canSubmit = draft.trim().length > 0 && !disabled;
  const resize = useCallback2(() => {
    const textarea = textareaRef.current;
    if (!textarea) {
      return;
    }
    textarea.style.height = "auto";
    const lineHeight = Number.parseFloat(
      getComputedStyle(textarea).lineHeight || "20",
    );
    const maxHeight = lineHeight * MAX_ROWS;
    textarea.style.height = `${Math.min(textarea.scrollHeight, maxHeight)}px`;
    textarea.style.overflowY =
      textarea.scrollHeight > maxHeight ? "auto" : "hidden";
  }, []);
  useLayoutEffect(() => {
    if (draft.length === 0 && textareaRef.current) {
      textareaRef.current.style.height = "";
    }
    resize();
  }, [draft, resize]);
  const handleChange = (event) => {
    const next = event.target.value;
    if (!isControlled) {
      setInternalValue(next);
    }
    onValueChange?.(next);
  };
  const submit = () => {
    if (isStreaming) {
      onStop?.();
      return;
    }
    if (!canSubmit) {
      return;
    }
    onSubmit?.(draft.trim());
    if (!isControlled) {
      setInternalValue("");
    }
  };
  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submit();
    }
  };
  const counterVisible =
    maxLength !== void 0 && draft.length >= maxLength * COUNTER_VISIBLE_RATIO;
  const overLimit = maxLength !== void 0 && draft.length > maxLength;
  return (
    <motion2.div
      className={cn(
        "relative w-full rounded-2xl border bg-background",
        isFocused ? "border-foreground/40" : "border-border",
        disabled && "opacity-60",
        className,
      )}
      layout={shouldReduceMotion ? false : "position"}
      style={{
        // The accent ring is the only place status shows here: a composer that
        // changes shape per state would fight the text the user is writing.
        boxShadow:
          state === "error" || state === "done"
            ? `0 0 0 1px ${accentColor}`
            : void 0,
      }}
      transition={shouldReduceMotion ? { duration: 0 } : SPRING_DEFAULT}
    >
      <AnimatePresence initial={false}>
        {attachments.length > 0 && (
          <motion2.div
            animate={{ gridTemplateRows: "1fr", opacity: 1 }}
            className="grid overflow-hidden"
            exit={
              shouldReduceMotion
                ? { opacity: 0, transition: { duration: 0 } }
                : { gridTemplateRows: "0fr", opacity: 0 }
            }
            initial={
              shouldReduceMotion
                ? { gridTemplateRows: "1fr", opacity: 1 }
                : { gridTemplateRows: "0fr", opacity: 0 }
            }
            transition={
              shouldReduceMotion
                ? { duration: 0 }
                : {
                    gridTemplateRows: { duration: 0.25, ease: EASE_OUT2 },
                    opacity: { duration: 0.18, ease: EASE_OUT2 },
                  }
            }
          >
            <div className="min-h-0 overflow-hidden">
              <ul className="flex list-none flex-wrap gap-2 px-3 pt-3">
                {attachments.map((attachment, index) => (
                  <motion2.li
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    className="flex items-center gap-1.5 rounded-lg border border-border bg-muted/50 py-1 pr-1 pl-2 text-xs"
                    exit={
                      shouldReduceMotion
                        ? { opacity: 0, transition: { duration: 0 } }
                        : { opacity: 0, scale: 0.9 }
                    }
                    initial={
                      shouldReduceMotion
                        ? { opacity: 1, scale: 1, y: 0 }
                        : { opacity: 0, scale: 0.9, y: 4 }
                    }
                    key={attachment.id}
                    layout={!shouldReduceMotion}
                    transition={
                      shouldReduceMotion
                        ? { duration: 0 }
                        : {
                            ...SPRING_DEFAULT,
                            delay: index * ATTACHMENT_STAGGER,
                          }
                    }
                  >
                    <span className="max-w-40 truncate">{attachment.name}</span>
                    {attachment.size !== void 0 && (
                      <span className="text-muted-foreground">
                        {formatSize(attachment.size)}
                      </span>
                    )}
                    {onRemoveAttachment ? (
                      <Button
                        aria-label={`Remove ${attachment.name}`}
                        className="size-6 text-muted-foreground"
                        onClick={() => onRemoveAttachment(attachment.id)}
                        size="icon-sm"
                        type="button"
                        variant="ghost"
                      >
                        <X aria-hidden="true" size={12} />
                      </Button>
                    ) : null}
                  </motion2.li>
                ))}
              </ul>
            </div>
          </motion2.div>
        )}
      </AnimatePresence>

      <textarea
        aria-label={ariaLabel}
        className="max-h-64 w-full resize-none bg-transparent px-4 pt-3 pb-2 text-base placeholder:text-muted-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset md:text-sm"
        disabled={disabled}
        onBlur={() => setIsFocused(false)}
        onChange={handleChange}
        onFocus={() => setIsFocused(true)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        ref={textareaRef}
        rows={MIN_ROWS}
        value={draft}
      />

      <div className="flex items-center justify-between gap-2 px-2 pb-2">
        <div className="flex min-w-0 items-center gap-1">
          {onAttach ? (
            <Button
              aria-label="Attach a file"
              className="text-muted-foreground"
              disabled={disabled}
              onClick={onAttach}
              size="icon-sm"
              type="button"
              variant="ghost"
            >
              <Paperclip aria-hidden="true" size={16} />
            </Button>
          ) : null}
          {children}
        </div>

        <div className="flex items-center gap-2">
          <AnimatePresence initial={false}>
            {counterVisible ? (
              <motion2.span
                animate={{ opacity: 1, y: 0 }}
                className={cn(
                  "text-xs tabular-nums",
                  overLimit ? "text-destructive" : "text-muted-foreground",
                )}
                exit={
                  shouldReduceMotion
                    ? { opacity: 0, transition: { duration: 0 } }
                    : { opacity: 0, y: 4 }
                }
                initial={
                  shouldReduceMotion
                    ? { opacity: 1, y: 0 }
                    : { opacity: 0, y: 4 }
                }
                transition={
                  shouldReduceMotion ? { duration: 0 } : SPRING_SNAPPY
                }
              >
                {draft.length}/{maxLength}
              </motion2.span>
            ) : null}
          </AnimatePresence>

          <AIPromptSubmit
            disabled={disabled || !(canSubmit || isStreaming)}
            isStreaming={isStreaming}
            onClick={submit}
            shouldReduceMotion={Boolean(shouldReduceMotion)}
            speed={stateMotion.speed}
          />
        </div>
      </div>
    </motion2.div>
  );
};
var AIPromptSubmit = ({
  disabled,
  isStreaming,
  onClick,
  shouldReduceMotion,
  speed,
}) => (
  <motion2.button
    aria-label={isStreaming ? "Stop generating" : "Send message"}
    className={cn(
      "flex size-9 items-center justify-center rounded-xl",
      disabled
        ? "bg-muted text-muted-foreground"
        : "bg-foreground text-background",
    )}
    disabled={disabled}
    onClick={onClick}
    transition={shouldReduceMotion ? { duration: 0 } : SPRING_DEFAULT}
    type="button"
    whileHover={disabled || shouldReduceMotion ? void 0 : { scale: 1.05 }}
    whileTap={disabled || shouldReduceMotion ? void 0 : { scale: 0.95 }}
  >
    {/* Real lucide glyphs, swapped rather than morphed.
     An earlier version interpolated one hand-authored `d` into another, which
     bought a nice fold at the cost of not being a lucide icon at all — and a
     filled wedge reads as "play", not "send". A thin stroked arrow is the
     convention, and lucide's own geometry is what the rest of the library
     uses. The swap is scale-and-fade so it still reads as one control. */}
    <AnimatePresence initial={false} mode="popLayout">
      <motion2.span
        animate={{ opacity: 1, scale: 1 }}
        className="flex items-center justify-center"
        exit={
          shouldReduceMotion
            ? { opacity: 0, transition: { duration: 0 } }
            : { opacity: 0, scale: 0.6 }
        }
        initial={
          shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.6 }
        }
        key={isStreaming ? "stop" : "send"}
        transition={
          shouldReduceMotion
            ? { duration: 0 }
            : { duration: 0.18 / speed, ease: EASE_OUT2 }
        }
      >
        {isStreaming ? (
          <Square
            aria-hidden="true"
            className="fill-current"
            size={STOP_ICON_SIZE}
            strokeWidth={0}
          />
        ) : (
          <ArrowUp aria-hidden="true" size={SUBMIT_ICON_SIZE} />
        )}
      </motion2.span>
    </AnimatePresence>
  </motion2.button>
);
var Ai_prompt_input_default = AIPromptInput;

// SmoothUI/image-generation-panel/index.tsx
var SPRING_DEFAULT2 = {
  bounce: 0.1,
  duration: 0.25,
  type: "spring",
};
var SPRING_SNAPPY2 = { bounce: 0, duration: 0.2, type: "spring" };
var PERCENT = 100;
var DEFAULT_COUNT = 4;
var DEFAULT_ASPECT_RATIO = "1 / 1";
var TILE_FINISH_STAGGER = 0.09;
var MIN_TILE_SPAN = 0.25;
var TILE_ENTER_STAGGER_SECONDS = 0.05;
var MAX_SHARP_BLUR_PX = 18;
var MOSAIC_BLUR_PX = 2;
var MOSAIC_SATURATE = 1.35;
var MOSAIC_SCALE = 1.08;
var MOSAIC_FADE_START = 0.3;
var MOSAIC_FADE_SPAN = 0.5;
var SHARP_FADE_START = 0.12;
var SHARP_FADE_SPAN = 0.5;
var SHARPEN_EXPONENT = 1.35;
var FOCUS_PULL_SCALE = 0.08;
var SCAN_DURATION_SECONDS = 1.9;
var SCAN_KEYFRAMES = ["translateY(-100%)", "translateY(124%)"];
var SHIMMER_DURATION_SECONDS = 1.6;
var CARET_DURATION_SECONDS = 1;
var CARET_TIMES = [0, 0.5, 0.5, 1];
var CARET_KEYFRAMES = [1, 1, 0, 0];
var PROMPT_PLACEHOLDER = "A lighthouse at dusk, long exposure\u2026";
var ACTION_ICON_SIZE = 15;
var STATUS_ICON_SIZE = 14;
var PLACEHOLDER_ICON_SIZE = 18;
var clamp01 = (value) => Math.min(1, Math.max(0, value));
const progressStyle = (value) => ({
  backgroundColor: "var(--color-brand, var(--brand, #1a73e8))",
  transform: `scaleX(${clamp01(value)})`,
});
var tileProgress = (batchProgress, index, count) => {
  const offset = index * TILE_FINISH_STAGGER;
  const span = Math.max(MIN_TILE_SPAN, 1 - (count - 1) * TILE_FINISH_STAGGER);
  return clamp01((batchProgress - offset) / span);
};
var ramp = (value, start, span) => clamp01((value - start) / span);
var DEFAULT_ASPECT_RATIOS = [
  { id: "square", label: "1:1", value: "1 / 1" },
  { id: "portrait", label: "4:5", value: "4 / 5" },
  { id: "wide", label: "16:9", value: "16 / 9" },
];
var STATUS_META = {
  done: { dot: "bg-emerald-500", label: "Ready" },
  error: { dot: "bg-destructive", label: "Failed" },
  generating: { dot: "bg-brand", label: "Rendering" },
  idle: { dot: "bg-muted-foreground/40", label: "Idle" },
  queued: { dot: "bg-amber-500", label: "Queued" },
};
var TILE_ACTION_CLASS =
  "relative flex size-8 cursor-pointer items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-sm transition-colors duration-150 ease-out before:absolute before:-inset-1 before:content-[''] hover:bg-black/75 focus-visible:outline-2 focus-visible:outline-white/90 focus-visible:outline-offset-2 motion-reduce:transition-none";
var EmptyTile = ({ aspectRatio, isQueued, shouldReduceMotion }) => (
  <div
    className="relative flex items-center justify-center overflow-hidden rounded-lg border border-border border-dashed bg-muted/40"
    style={{ aspectRatio }}
  >
    {isQueued ? (
      <motion3.span
        animate={
          shouldReduceMotion ? { opacity: 0.6 } : { opacity: [0.3, 0.7, 0.3] }
        }
        aria-hidden="true"
        className="absolute inset-0 bg-foreground/5"
        transition={
          shouldReduceMotion
            ? { duration: 0 }
            : {
                duration: SHIMMER_DURATION_SECONDS,
                ease: EASE_LINEAR,
                repeat: Number.POSITIVE_INFINITY,
              }
        }
      />
    ) : null}
    <span className="relative flex flex-col items-center gap-1.5 text-muted-foreground/60">
      <ImageIcon aria-hidden="true" size={PLACEHOLDER_ICON_SIZE} />
      <span className="text-[11px]">{isQueued ? "Queued" : "Empty"}</span>
    </span>
  </div>
);
var ImageGenerationTile = ({
  aspectRatio,
  image,
  index,
  onSelect,
  onVariations,
  progress,
  selected = false,
  shouldReduceMotion,
  status,
}) => {
  if (!image) {
    return (
      <EmptyTile
        aspectRatio={aspectRatio}
        isQueued={status === "queued" || status === "generating"}
        shouldReduceMotion={shouldReduceMotion}
      />
    );
  }
  const local = shouldReduceMotion ? 1 : progress;
  const isResolving = local < 1;
  const sharpness = local ** SHARPEN_EXPONENT;
  const mosaicOpacity = 1 - ramp(local, MOSAIC_FADE_START, MOSAIC_FADE_SPAN);
  const sharpOpacity = ramp(local, SHARP_FADE_START, SHARP_FADE_SPAN);
  const sharpBlur = MAX_SHARP_BLUR_PX * (1 - sharpness);
  const canAct = !isResolving && status === "done";
  return (
    <motion3.div
      animate={{ opacity: 1, transform: "scale(1)" }}
      className={cn(
        "group relative isolate overflow-hidden rounded-lg border bg-muted",
        selected ? "border-brand" : "border-border",
      )}
      initial={
        shouldReduceMotion ? false : { opacity: 0, transform: "scale(0.96)" }
      }
      style={{ aspectRatio }}
      transition={
        shouldReduceMotion
          ? { duration: 0 }
          : { ...SPRING_DEFAULT2, delay: index * TILE_ENTER_STAGGER_SECONDS }
      }
    >
      {/* Blocky first pass — a low-res mosaic of the real result. */}
      <img
        alt=""
        aria-hidden="true"
        className="absolute inset-0 size-full object-cover"
        src={image.preview ?? image.src}
        style={{
          filter: `blur(${MOSAIC_BLUR_PX}px) saturate(${MOSAIC_SATURATE})`,
          imageRendering: "pixelated",
          opacity: mosaicOpacity,
          transform: `scale(${MOSAIC_SCALE + (1 - local) * 0.04})`,
        }}
      />

      {/* The result, sharpening as it crossfades over the mosaic. */}
      <img
        alt={image.alt}
        className="absolute inset-0 size-full object-cover"
        src={image.src}
        style={{
          filter: sharpBlur > 0 ? `blur(${sharpBlur}px)` : void 0,
          opacity: sharpOpacity,
          transform: `scale(${1 + FOCUS_PULL_SCALE * (1 - local)})`,
        }}
      />

      {isResolving && !shouldReduceMotion ? (
        <motion3.span
          animate={{ transform: SCAN_KEYFRAMES }}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[45%] mix-blend-screen"
          transition={{
            duration: SCAN_DURATION_SECONDS,
            ease: EASE_LINEAR,
            repeat: Number.POSITIVE_INFINITY,
          }}
        >
          {/* Gradient trail — dark at the tail, brightening toward the edge. */}
          <span className="absolute inset-0 bg-gradient-to-b from-transparent via-brand/30 to-brand/70" />
          {/* Soft leading edge: a blurred bloom that glows over the image. */}
          <span className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-b from-transparent to-white/75 blur-[7px]" />
          {/* The band itself — a crisp, clearly visible bright line. */}
          <span className="absolute inset-x-0 bottom-0 h-[2px] bg-white/95" />
        </motion3.span>
      ) : null}

      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-start p-2">
        <AnimatePresence2 initial={false} mode="wait">
          {(() => {
            if (isResolving) {
              return (
                <motion3.span
                  animate={{ opacity: 1, transform: "translateY(0px)" }}
                  className="rounded-full bg-black/55 px-2 py-0.5 font-mono text-[11px] text-white tabular-nums backdrop-blur-sm"
                  exit={
                    shouldReduceMotion
                      ? { opacity: 0, transition: { duration: 0 } }
                      : { opacity: 0, transform: "translateY(-4px)" }
                  }
                  initial={
                    shouldReduceMotion
                      ? false
                      : { opacity: 0, transform: "translateY(4px)" }
                  }
                  key="progress"
                  transition={
                    shouldReduceMotion ? { duration: 0 } : SPRING_SNAPPY2
                  }
                >
                  {`${Math.round(local * PERCENT)}%`}
                </motion3.span>
              );
            }
            if (image.seed) {
              return (
                <motion3.span
                  animate={{ opacity: 1, transform: "translateY(0px)" }}
                  className="rounded-full bg-black/55 px-2 py-0.5 font-mono text-[11px] text-white tabular-nums backdrop-blur-sm"
                  exit={
                    shouldReduceMotion
                      ? { opacity: 0, transition: { duration: 0 } }
                      : { opacity: 0, transform: "translateY(-4px)" }
                  }
                  initial={
                    shouldReduceMotion
                      ? false
                      : { opacity: 0, transform: "translateY(4px)" }
                  }
                  key="seed"
                  transition={
                    shouldReduceMotion ? { duration: 0 } : SPRING_SNAPPY2
                  }
                >
                  {image.seed}
                </motion3.span>
              );
            }
            return null;
          })()}
        </AnimatePresence2>
      </div>

      {isResolving ? (
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-1 bg-black/25"
        >
          <span
            className="block h-full origin-left bg-brand"
            style={progressStyle(local)}
          />
        </span>
      ) : null}

      {canAct ? (
        <div className="absolute inset-0 flex translate-y-1 items-start justify-end gap-1 bg-gradient-to-b from-black/45 via-transparent to-transparent p-2 opacity-0 transition-[opacity,translate] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:translate-y-0 group-hover:opacity-100 motion-reduce:translate-y-0 motion-reduce:transition-none">
          <a
            aria-label={`Download ${image.alt}`}
            className={TILE_ACTION_CLASS}
            download
            href={image.src}
          >
            <Download aria-hidden="true" size={ACTION_ICON_SIZE} />
          </a>
          {onVariations ? (
            <button
              aria-label={`Make variations of ${image.alt}`}
              className={TILE_ACTION_CLASS}
              onClick={() => onVariations(image)}
              type="button"
            >
              <Shuffle aria-hidden="true" size={ACTION_ICON_SIZE} />
            </button>
          ) : null}
          {onSelect ? (
            <button
              aria-label={`Select ${image.alt}`}
              aria-pressed={selected}
              className={cn(
                TILE_ACTION_CLASS,
                selected && "bg-brand text-white hover:bg-brand",
              )}
              onClick={() => onSelect(image)}
              type="button"
            >
              <Check aria-hidden="true" size={ACTION_ICON_SIZE} />
            </button>
          ) : null}
        </div>
      ) : null}
    </motion3.div>
  );
};
var ImageGenerationPanel = ({
  aspectRatio,
  aspectRatios = DEFAULT_ASPECT_RATIOS,
  chrome = "full",
  className,
  composerPlacement = "top",
  count = DEFAULT_COUNT,
  error,
  images = [],
  model = "smoothui-diffusion v2",
  onAspectRatioChange,
  onCancel,
  onGenerate,
  onPromptChange,
  onRetry,
  onSelect,
  onVariations,
  presets = [],
  progress = 0,
  prompt,
  seed,
  status,
  typing = false,
}) => {
  const shouldReduceMotion = Boolean(useReducedMotion3());
  const panelId = useId();
  const [internalPrompt, setInternalPrompt] = useState5("");
  const [selectedId, setSelectedId] = useState5(null);
  const [internalStatus, setInternalStatus] = useState5("idle");
  const [internalRatio, setInternalRatio] = useState5(
    aspectRatios[0]?.value ?? DEFAULT_ASPECT_RATIO,
  );
  const isPromptControlled = prompt !== void 0;
  const draft = isPromptControlled ? prompt : internalPrompt;
  const isStatusControlled = status !== void 0;
  const effectiveStatus = isStatusControlled ? status : internalStatus;
  const isBusy =
    effectiveStatus === "queued" || effectiveStatus === "generating";
  const isRatioControlled = aspectRatio !== void 0;
  const activeRatio = isRatioControlled ? aspectRatio : internalRatio;
  const setDraft = (value) => {
    if (!isPromptControlled) {
      setInternalPrompt(value);
    }
    onPromptChange?.(value);
  };
  const pickRatio = (value) => {
    if (!isRatioControlled) {
      setInternalRatio(value);
    }
    onAspectRatioChange?.(value);
  };
  const togglePreset = (preset) => {
    if (isBusy) {
      return;
    }
    const marker = `, ${preset.label}`;
    setDraft(
      draft.includes(marker) ? draft.replace(marker, "") : `${draft}${marker}`,
    );
  };
  const selectImage = onSelect
    ? (image) => {
        setSelectedId(image.id);
        onSelect(image);
      }
    : void 0;
  const handleGenerate = async () => {
    if (!(draft.trim() && onGenerate) || isBusy) {
      return;
    }
    if (isStatusControlled) {
      await onGenerate(draft.trim());
      return;
    }
    setInternalStatus("queued");
    try {
      await new Promise((resolve) => setTimeout(resolve, 0));
      setInternalStatus("generating");
      await onGenerate(draft.trim());
      setInternalStatus("done");
    } catch {
      setInternalStatus("error");
    }
  };
  const statusMeta = STATUS_META[effectiveStatus];
  const percent = Math.round(clamp01(progress) * PERCENT);
  const composerState = (() => {
    if (effectiveStatus === "error") {
      return "error";
    }
    if (isBusy) {
      return onCancel ? "streaming" : "thinking";
    }
    return "idle";
  })();
  const announcement = (() => {
    switch (effectiveStatus) {
      case "queued":
        return "Request queued.";
      case "generating":
        return `Generating ${count} images, ${percent} percent.`;
      case "done":
        return `${count} images ready.`;
      case "error":
        return error ?? "Generation failed.";
      default:
        return "";
    }
  })();
  const isMinimal = chrome === "minimal";
  const isComposerFirst = composerPlacement === "top";
  const showSeed = !isMinimal;
  const hasComposerMeta =
    presets.length > 0 || aspectRatios.length > 0 || showSeed;
  const composer = (
    <div
      className={cn(
        "flex flex-col gap-2.5 border-border p-3.5",
        isComposerFirst ? "border-b" : "border-t",
      )}
    >
      {/* The composer is AIPromptInput — the library's own chat-style field, so
       the prompt bar here behaves exactly like the one in every other AI
       surface: one rounded container, focus on the container, the send
       control inside it, Enter to submit and Shift+Enter for a newline. */}
      <div className="relative">
        <Ai_prompt_input_default
          aria-label="Prompt"
          className={cn(
            typing &&
              "[&_textarea]:pointer-events-none [&_textarea]:text-transparent [&_textarea]:caret-transparent",
          )}
          disabled={isBusy && !onCancel}
          onStop={onCancel}
          onSubmit={handleGenerate}
          onValueChange={setDraft}
          placeholder={typing ? "" : PROMPT_PLACEHOLDER}
          state={composerState}
          value={draft}
        />
        {typing ? (
          <p
            aria-hidden="true"
            className="pointer-events-none absolute top-px right-px left-px whitespace-pre-wrap break-words px-4 pt-3 text-base text-foreground md:text-sm"
          >
            {draft}
            <motion3.span
              animate={
                shouldReduceMotion
                  ? { opacity: 1 }
                  : { opacity: CARET_KEYFRAMES }
              }
              className="ml-px inline-block h-3.5 w-px translate-y-0.5 bg-brand align-middle"
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : {
                      duration: CARET_DURATION_SECONDS,
                      ease: EASE_LINEAR,
                      repeat: Number.POSITIVE_INFINITY,
                      times: CARET_TIMES,
                    }
              }
            />
          </p>
        ) : null}
      </div>

      {hasComposerMeta ? (
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-2">
          {presets.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {presets.map((preset) => {
                const active = draft.includes(`, ${preset.label}`);
                return (
                  <button
                    aria-pressed={active}
                    className={cn(
                      "cursor-pointer rounded-full border px-2.5 py-1 text-xs transition-colors duration-150 ease-out disabled:cursor-default disabled:opacity-60 motion-reduce:transition-none",
                      active
                        ? "border-foreground/25 bg-foreground/10 text-foreground"
                        : "border-border text-muted-foreground hover:text-foreground",
                    )}
                    disabled={isBusy}
                    key={preset.id}
                    onClick={() => togglePreset(preset)}
                    type="button"
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          ) : null}

          {aspectRatios.length > 0 ? (
            <div className="flex gap-0.5 rounded-md bg-muted/70 p-0.5">
              {aspectRatios.map((ratio) => {
                const active = ratio.value === activeRatio;
                return (
                  <button
                    aria-label={`Aspect ratio ${ratio.label}`}
                    aria-pressed={active}
                    className={cn(
                      "relative cursor-pointer rounded-sm px-2 py-1 text-xs transition-colors duration-150 ease-out disabled:cursor-default disabled:opacity-60 motion-reduce:transition-none",
                      active ? "text-foreground" : "text-muted-foreground",
                    )}
                    disabled={isBusy}
                    key={ratio.id}
                    onClick={() => pickRatio(ratio.value)}
                    type="button"
                  >
                    {active ? (
                      <motion3.span
                        aria-hidden="true"
                        className="absolute inset-0 rounded-sm bg-background shadow-black/10 shadow-xs"
                        layoutId={`${panelId}-ratio`}
                        transition={
                          shouldReduceMotion ? { duration: 0 } : SPRING_SNAPPY2
                        }
                      />
                    ) : null}
                    <span className="relative">{ratio.label}</span>
                  </button>
                );
              })}
            </div>
          ) : null}

          {showSeed ? (
            <span className="ml-auto flex items-center gap-2 overflow-hidden rounded-md border border-border border-dashed px-2 py-1 font-mono text-[11px] text-muted-foreground tabular-nums">
              seed
              <AnimatePresence2 initial={false} mode="wait">
                <motion3.span
                  animate={{ opacity: 1, transform: "translateY(0px)" }}
                  className="text-foreground"
                  exit={
                    shouldReduceMotion
                      ? { opacity: 0, transition: { duration: 0 } }
                      : { opacity: 0, transform: "translateY(-4px)" }
                  }
                  initial={
                    shouldReduceMotion
                      ? false
                      : { opacity: 0, transform: "translateY(4px)" }
                  }
                  key={seed ?? "empty"}
                  transition={
                    shouldReduceMotion ? { duration: 0 } : SPRING_SNAPPY2
                  }
                >
                  {seed ?? "\u2014"}
                </motion3.span>
              </AnimatePresence2>
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
  const tiles = (
    <div
      className={cn(
        "grid gap-2.5 p-3.5",
        count === 1 ? "grid-cols-1" : "grid-cols-2",
      )}
    >
      {Array.from({ length: count }, (_, index) => (
        <ImageGenerationTile
          aspectRatio={activeRatio}
          image={images[index]}
          index={index}
          key={images[index]?.id ?? `slot-${index}`}
          onSelect={selectImage}
          onVariations={onVariations}
          progress={tileProgress(clamp01(progress), index, count)}
          selected={images[index]?.id === selectedId}
          shouldReduceMotion={shouldReduceMotion}
          status={effectiveStatus}
        />
      ))}
    </div>
  );
  const body = isComposerFirst ? (
    <>
      {composer}
      {tiles}
    </>
  ) : (
    <>
      {tiles}
      {composer}
    </>
  );
  return (
    <div
      className={cn(
        "flex w-full flex-col overflow-hidden rounded-2xl border border-border bg-background shadow-black/5 shadow-sm",
        className,
      )}
    >
      {isMinimal ? null : (
        <header className="flex items-center justify-between gap-3 border-border border-b px-4 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <motion3.span
              animate={
                isBusy && !shouldReduceMotion
                  ? { opacity: [1, 0.5, 1], scale: [1, 1.08, 1] }
                  : { opacity: 1, scale: 1 }
              }
              className="flex size-8 shrink-0 items-center justify-center rounded-md bg-brand/10 text-brand"
              transition={
                isBusy && !shouldReduceMotion
                  ? {
                      duration: 0.9,
                      ease: [0.45, 0.05, 0.55, 0.95],
                      repeat: Number.POSITIVE_INFINITY,
                    }
                  : { duration: shouldReduceMotion ? 0 : 0.2 }
              }
            >
              <Sparkles aria-hidden="true" size={STATUS_ICON_SIZE} />
            </motion3.span>
            <div className="min-w-0">
              <p className="truncate font-medium text-foreground text-sm leading-tight">
                Image generation
              </p>
              <p className="truncate font-mono text-[11px] text-muted-foreground leading-tight">
                {model}
              </p>
            </div>
          </div>
          <span className="flex shrink-0 items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-muted-foreground text-xs">
            <motion3.span
              animate={
                isBusy && !shouldReduceMotion
                  ? { opacity: [1, 0.35, 1], scale: [1, 0.8, 1] }
                  : { opacity: 1, scale: 1 }
              }
              aria-hidden="true"
              className={cn("size-1.5 rounded-full", statusMeta.dot)}
              transition={
                isBusy && !shouldReduceMotion
                  ? {
                      duration: 0.9,
                      ease: [0.45, 0.05, 0.55, 0.95],
                      repeat: Number.POSITIVE_INFINITY,
                    }
                  : { duration: shouldReduceMotion ? 0 : 0.2 }
              }
            />
            <AnimatePresence2 initial={false} mode="wait">
              <motion3.span
                animate={{ opacity: 1, transform: "translateY(0px)" }}
                exit={
                  shouldReduceMotion
                    ? { opacity: 0, transition: { duration: 0 } }
                    : { opacity: 0, transform: "translateY(-3px)" }
                }
                initial={
                  shouldReduceMotion
                    ? false
                    : { opacity: 0, transform: "translateY(3px)" }
                }
                key={effectiveStatus}
                transition={
                  shouldReduceMotion ? { duration: 0 } : SPRING_SNAPPY2
                }
              >
                {statusMeta.label}
              </motion3.span>
            </AnimatePresence2>
          </span>
        </header>
      )}

      <span aria-live="polite" className="sr-only" role="status">
        {announcement}
      </span>

      {body}

      {effectiveStatus === "error" ? (
        <div
          className="flex items-center justify-between gap-3 border-border border-t bg-destructive/10 px-4 py-2.5 text-destructive text-sm"
          role="alert"
        >
          <span className="flex items-center gap-1.5">
            <AlertCircle aria-hidden="true" size={STATUS_ICON_SIZE} />
            {error ?? "Something went wrong generating these images."}
          </span>
          {onRetry ? (
            <button
              className="cursor-pointer font-medium underline-offset-2 hover:underline"
              onClick={onRetry}
              type="button"
            >
              Retry
            </button>
          ) : null}
        </div>
      ) : null}

      {isMinimal ? null : (
        <>
          <footer className="flex items-center justify-between gap-3 border-border border-t px-4 py-2.5 text-muted-foreground text-xs">
            {isBusy ? (
              <Ai_loader_default
                label={effectiveStatus === "queued" ? "Queued" : "Rendering"}
                variant="dots"
              />
            ) : (
              <span>
                {effectiveStatus === "done"
                  ? `${count} images \xB7 ${activeRatio.replace(/\s/g, "")}`
                  : `${count} images \xB7 ${activeRatio.replace(/\s/g, "")} \xB7 ready when you are`}
              </span>
            )}
            <span className="font-mono tabular-nums">{percent}%</span>
          </footer>

          <span aria-hidden="true" className="block h-1 w-full bg-border">
            <span
              className="block h-full origin-left bg-brand"
              style={progressStyle(progress)}
            />
          </span>
        </>
      )}
    </div>
  );
};
var Image_generation_panel_default = ImageGenerationPanel;

// Interactive preview
import { useState as useState6 } from "react";
function artwork(i) {
  const palette = [
    ["#fac38b", "#b65170", "#502952"],
    ["#9af2df", "#548fbd", "#292a65"],
    ["#f5dd90", "#6bac91", "#244f64"],
    ["#efb6ee", "#966cb2", "#352752"],
  ][i % 4];
  const [sky, hills, water] = palette;
  return (
    "data:image/svg+xml," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 330"><defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset="1" stop-color="${hills}"/></linearGradient></defs><path fill="url(#s)" d="M0 0h640v330H0z"/><circle cx="${170 + (i % 4) * 75}" cy="95" r="43" fill="#fff4ce"/><path fill="${hills}" d="M0 220Q85 190 142 130T310 168T505 150T640 143V330H0Z"/><path fill="${water}" d="M0 240Q110 160 230 206T460 221T640 195V330H0Z"/></svg>`,
    )
  );
}
function Demo() {
  const [progress, setProgress] = useState6(0.44);
  return (
    <section
      style={{ width: "min(80vw,510px)", zoom: innerHeight < 320 ? 0.78 : 1 }}
    >
      <Image_generation_panel_default
        chrome="minimal"
        prompt="山间暮色"
        aspectRatio="3 / 1"
        aspectRatios={[]}
        count={2}
        images={[0, 1].map((i) => ({
          id: String(i),
          alt: "\u5C71\u8272",
          src: artwork(i),
        }))}
        status={progress === 1 ? "done" : "generating"}
        progress={progress}
      />
      <label>
        揭示进度{" "}
        <input
          aria-label="揭示进度"
          type="range"
          min="0"
          max="1"
          step=".01"
          value={progress}
          onChange={(e) => setProgress(+e.target.value)}
        />
      </label>
    </section>
  );
}
export { Demo as default };
