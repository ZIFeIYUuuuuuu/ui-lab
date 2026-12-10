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
import { motion, useReducedMotion, useTransform } from "motion/react";
import { useMotionValue } from "motion/react";
const AI_STATE_MOTION = {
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
const getAIStateMotion = (s) => AI_STATE_MOTION[s] ?? AI_STATE_MOTION.idle;
const useAmplitudeValue = (v) => useMotionValue(v ?? 0);
const SIZE_THRESHOLD_SMALL = 50;
const PIXEL_SIZE = /^\d+(?:\.\d+)?px$/;
const SIZE_THRESHOLD_TINY = 30;
const SIZE_THRESHOLD_MEDIUM = 100;
const BLUR_MULTIPLIER_SMALL = 8e-3;
const BLUR_MIN_SMALL = 1;
const BLUR_MULTIPLIER_LARGE = 0.015;
const BLUR_MIN_LARGE = 4;
const CONTRAST_MULTIPLIER_SMALL = 4e-3;
const CONTRAST_MIN_SMALL = 1.2;
const CONTRAST_MULTIPLIER_LARGE = 8e-3;
const CONTRAST_MIN_LARGE = 1.5;
const DOT_SIZE_MULTIPLIER_SMALL = 4e-3;
const DOT_SIZE_MIN_SMALL = 0.05;
const DOT_SIZE_MULTIPLIER_LARGE = 8e-3;
const DOT_SIZE_MIN_LARGE = 0.1;
const SHADOW_MULTIPLIER_SMALL = 4e-3;
const SHADOW_MIN_SMALL = 0.5;
const SHADOW_MULTIPLIER_LARGE = 8e-3;
const SHADOW_MIN_LARGE = 2;
const MASK_RADIUS_TINY = "0%";
const MASK_RADIUS_SMALL = "5%";
const MASK_RADIUS_MEDIUM = "15%";
const MASK_RADIUS_LARGE = "25%";
const CONTRAST_TINY = 1.1;
const CONTRAST_MULTIPLIER_FINAL = 1.2;
const CONTRAST_MIN_FINAL = 1.3;
const AMPLITUDE_BLUR_FALLOFF = 0.45;
const AMPLITUDE_SCALE_GAIN = 0.12;
const ERROR_SHAKE_KEYFRAMES = [0, -3, 3, 0];
const ERROR_SHAKE_DURATION = 0.18;
const EASE_IN_OUT = [0.645, 0.045, 0.355, 1];
const GLOW_MAX_OPACITY = 0.55;
const RIM_RATIO = 0.06;
const RIM_MIN = 1.5;
const DRIFT_BASE_SECONDS = 12;
const BREATHE_SCALE = [1, 1.035, 1];
const BREATHE_SECONDS = 5.5;
const SPRING_DEFAULT = {
  bounce: 0.1,
  duration: 0.25,
  type: "spring",
};
const OrbRenderer = ({
  size = "192px",
  className,
  colors,
  animationDuration = 20,
  amplitude,
  state = "idle",
  surfaceOnly = false,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const amplitudeValue = useAmplitudeValue(amplitude);
  const stateMotion = getAIStateMotion(state);
  const defaultColors = {
    bg: "oklch(94% 0.04 348)",
    c1: "oklch(72% 0.22 350)",
    // Pink
    c2: "oklch(83% 0.13 350)",
    // Blush
    c3: "oklch(60% 0.23 350)",
    // Raspberry
    c4: "oklch(75% 0.20 340)",
    // Magenta, the fourth stop for variety
  };
  const finalColors = { ...defaultColors, ...colors };
  const glowColor = finalColors.c2;
  const sizeValue = PIXEL_SIZE.test(size) ? Number.parseFloat(size) : 128;
  const blurAmount =
    sizeValue < SIZE_THRESHOLD_SMALL
      ? Math.max(sizeValue * BLUR_MULTIPLIER_SMALL, BLUR_MIN_SMALL)
      : Math.max(sizeValue * BLUR_MULTIPLIER_LARGE, BLUR_MIN_LARGE);
  const contrastAmount =
    sizeValue < SIZE_THRESHOLD_SMALL
      ? Math.max(sizeValue * CONTRAST_MULTIPLIER_SMALL, CONTRAST_MIN_SMALL)
      : Math.max(sizeValue * CONTRAST_MULTIPLIER_LARGE, CONTRAST_MIN_LARGE);
  const dotSize =
    sizeValue < SIZE_THRESHOLD_SMALL
      ? Math.max(sizeValue * DOT_SIZE_MULTIPLIER_SMALL, DOT_SIZE_MIN_SMALL)
      : Math.max(sizeValue * DOT_SIZE_MULTIPLIER_LARGE, DOT_SIZE_MIN_LARGE);
  const shadowSpread =
    sizeValue < SIZE_THRESHOLD_SMALL
      ? Math.max(sizeValue * SHADOW_MULTIPLIER_SMALL, SHADOW_MIN_SMALL)
      : Math.max(sizeValue * SHADOW_MULTIPLIER_LARGE, SHADOW_MIN_LARGE);
  const getMaskRadius = (value) => {
    if (value < SIZE_THRESHOLD_TINY) {
      return MASK_RADIUS_TINY;
    }
    if (value < SIZE_THRESHOLD_SMALL) {
      return MASK_RADIUS_SMALL;
    }
    if (value < SIZE_THRESHOLD_MEDIUM) {
      return MASK_RADIUS_MEDIUM;
    }
    return MASK_RADIUS_LARGE;
  };
  const maskRadius = getMaskRadius(sizeValue);
  const getFinalContrast = (value) => {
    if (value < SIZE_THRESHOLD_TINY) {
      return CONTRAST_TINY;
    }
    if (value < SIZE_THRESHOLD_SMALL) {
      return Math.max(
        contrastAmount * CONTRAST_MULTIPLIER_FINAL,
        CONTRAST_MIN_FINAL,
      );
    }
    return contrastAmount;
  };
  const finalContrast = getFinalContrast(sizeValue);
  const reactivity = shouldReduceMotion ? 0 : stateMotion.reactivity;
  const reactiveBlur = useTransform(amplitudeValue, (level) => {
    const focus = 1 - level * reactivity * AMPLITUDE_BLUR_FALLOFF;
    return `${blurAmount * focus}px`;
  });
  const reactiveScale = useTransform(
    amplitudeValue,
    (level) => stateMotion.scale + level * reactivity * AMPLITUDE_SCALE_GAIN,
  );
  const loopDuration = shouldReduceMotion
    ? animationDuration
    : animationDuration / stateMotion.speed;
  const rim = Math.max(sizeValue * RIM_RATIO, RIM_MIN);
  const driftDuration = (DRIFT_BASE_SECONDS / (1 + stateMotion.speed)) * 2;
  const getRootAnimate = () => {
    if (shouldReduceMotion || surfaceOnly) {
      return { scale: 1, x: 0 };
    }
    if (state === "error") {
      return { scale: 1, x: ERROR_SHAKE_KEYFRAMES };
    }
    if (stateMotion.motif === "breathe") {
      return { scale: BREATHE_SCALE, x: 0 };
    }
    return { scale: 1, x: 0 };
  };
  const getRootTransition = () => {
    if (shouldReduceMotion || surfaceOnly) {
      return { duration: 0 };
    }
    if (state === "error") {
      return { duration: ERROR_SHAKE_DURATION, ease: EASE_IN_OUT };
    }
    if (stateMotion.motif === "breathe") {
      return {
        duration: BREATHE_SECONDS,
        ease: EASE_IN_OUT,
        repeat: Number.POSITIVE_INFINITY,
      };
    }
    return SPRING_DEFAULT;
  };
  return (
    // The gradient disc clips its own overflow, so the bloom and the status
    // motif have to live in a wrapper rather than inside it.
    <motion.div
      animate={getRootAnimate()}
      className={cn("relative", className)}
      style={{
        "--orb-size": size,
        height: size,
        width: size,
      }}
      transition={getRootTransition()}
    >
      {/* Bloom tinted by the state's semantic accent. */}
      <motion.div
        animate={{ opacity: stateMotion.glow * GLOW_MAX_OPACITY }}
        className="absolute rounded-full"
        style={{
          background: `radial-gradient(circle closest-side, ${glowColor} 0%, color-mix(in srgb, ${glowColor} 20%, transparent) 58%, transparent 100%)`,
          inset: "-24%",
          pointerEvents: "none",
        }}
        transition={shouldReduceMotion ? { duration: 0 } : SPRING_DEFAULT}
      />

      <motion.div
        className="siri-orb-clip"
        data-siri-orb-clip=""
        style={{ scale: surfaceOnly ? 1 : reactiveScale }}
      >
        <motion.div
          className="siri-orb"
          style={{
            "--animation-duration": `${loopDuration}s`,
            "--bg": finalColors.bg,
            "--blur-amount": reactiveBlur,
            "--c1": finalColors.c1,
            "--c2": finalColors.c2,
            "--c3": finalColors.c3,
            "--c4": finalColors.c4,
            "--contrast-amount": finalContrast,
            "--dot-mask":
              maskRadius === "0%"
                ? "none"
                : `radial-gradient(black ${maskRadius}, transparent 75%)`,
            "--dot-size": `${dotSize}px`,
            "--drift-duration": `${driftDuration}s`,
            "--rim": `${rim}px`,
            "--shadow-spread": `${shadowSpread}px`,
            // Saturation and hue only affect the gradient disc. Applying them
            // to the whole component would desaturate the semantic accent too,
            // and `error` would lose the very red that identifies it.
            filter: `saturate(${stateMotion.saturation}) hue-rotate(${stateMotion.hueRotate}deg)`,
            height: "100%",
            width: "100%",
          }}
        >
          {/* Specular sheen and depth rim. The mesh alone reads as a flat blurred
       disc; a drifting highlight plus a lit top edge and shaded bottom are
       what make it read as a sphere. */}
          <span aria-hidden="true" className="siri-orb-layer siri-orb-sheen" />
          <span aria-hidden="true" className="siri-orb-layer siri-orb-rim" />
          <style>{`
        @property --smoothui-siri-angle {
          syntax: "<angle>";
          inherits: false;
          initial-value: 0deg;
        }

        /* Keep the compositor clip separate from the animated filters. A
           border radius alone does not clip promoted children in WebKit. */
        .siri-orb-clip {
          position: absolute;
          inset: 0;
          border-radius: 50%;
          overflow: hidden;
          -webkit-clip-path: circle(50% at 50% 50%);
          clip-path: circle(50% at 50% 50%);
          isolation: isolate;
        }

        .siri-orb {
          background: var(--bg);
          display: grid;
          grid-template-areas: "stack";
          overflow: hidden;
          border-radius: 50%;
          position: relative;
          isolation: isolate;
        }

        .siri-orb::before,
        .siri-orb::after,
        .siri-orb > .siri-orb-layer {
          content: "";
          display: block;
          grid-area: stack;
          width: 100%;
          height: 100%;
          border-radius: 50%;
        }

        /* Glassy highlight that drifts, so the sheen never sits still enough to
           read as a printed-on gradient. */
        .siri-orb-sheen {
          background:
            radial-gradient(circle at 30% 24%, hsl(0 0% 100% / 0.32), transparent 34%),
            radial-gradient(circle at 72% 80%, hsl(0 0% 100% / 0.07), transparent 48%);
          mix-blend-mode: screen;
          animation: siri-drift var(--drift-duration) ease-in-out infinite alternate;
        }

        /* Lit top edge, shaded bottom, thin inner ring. */
        .siri-orb-rim {
          box-shadow:
            inset 0 0 0 1px hsl(0 0% 100% / 0.16),
            inset 0 calc(var(--rim) * 1) calc(var(--rim) * 2) hsl(0 0% 100% / 0.22),
            inset 0 calc(var(--rim) * -1.2) calc(var(--rim) * 2.4) hsl(0 0% 0% / 0.4);
          pointer-events: none;
        }

        @keyframes siri-drift {
          0% { transform: translate(-6%, -4%) scale(1.05); }
          100% { transform: translate(7%, 6%) scale(1.12); }
        }

        .siri-orb::before {
          background:
            conic-gradient(
              from calc(var(--smoothui-siri-angle) * 2) at 25% 70%,
              var(--c3),
              transparent 20% 80%,
              var(--c3)
            ),
            conic-gradient(
              from calc(var(--smoothui-siri-angle) * 2) at 45% 75%,
              var(--c2),
              transparent 30% 60%,
              var(--c2)
            ),
            conic-gradient(
              from calc(var(--smoothui-siri-angle) * -3) at 80% 20%,
              var(--c1),
              transparent 40% 60%,
              var(--c1)
            ),
            conic-gradient(
              from calc(var(--smoothui-siri-angle) * 1.5) at 60% 35%,
              var(--c4),
              transparent 25% 75%,
              var(--c4)
            ),
            conic-gradient(
              from calc(var(--smoothui-siri-angle) * 2) at 15% 5%,
              var(--c2),
              transparent 10% 90%,
              var(--c2)
            ),
            conic-gradient(
              from calc(var(--smoothui-siri-angle) * 1) at 20% 80%,
              var(--c1),
              transparent 10% 90%,
              var(--c1)
            ),
            conic-gradient(
              from calc(var(--smoothui-siri-angle) * -2) at 85% 10%,
              var(--c3),
              transparent 20% 80%,
              var(--c3)
            );
          box-shadow: inset var(--bg) 0 0 var(--shadow-spread)
            calc(var(--shadow-spread) * 0.2);
          /* The saturate() pass is what keeps the colour alive after the blur
             and the overlaid dot pattern have both eaten into it. */
          filter: blur(var(--blur-amount)) contrast(var(--contrast-amount))
            saturate(1.4);
          animation: smoothui-siri-spin var(--animation-duration) linear infinite;
        }

        .siri-orb::after {
          background-image: radial-gradient(
            circle at center,
            var(--bg) var(--dot-size),
            transparent var(--dot-size)
          );
          background-size: calc(var(--dot-size) * 2) calc(var(--dot-size) * 2);
          opacity: 0.24;
          pointer-events: none;
          mask-image: var(--dot-mask);
        }

        @keyframes smoothui-siri-spin {
          to {
            --smoothui-siri-angle: 360deg;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .siri-orb::before,
          .siri-orb-sheen {
            animation: none;
          }
        }
      `}</style>
        </motion.div>
      </motion.div>
    </motion.div>
  );
};
function SiriOrbSurface(props) {
  return <OrbRenderer {...props} surfaceOnly />;
}
function SiriOrb(props) {
  return <OrbRenderer {...props} />;
}
function Demo() {
  const [i, set] = React.useState(0);
  return (
    <button
      className="grid justify-items-center gap-5 text-sky-100"
      onClick={() => set((i + 1) % 3)}
    >
      <SiriOrb
        size="116px"
        state={["idle", "listening", "streaming"][i]}
        colors={{
          bg: "#17182d",
          c1: "#40cfff",
          c2: "#7772ff",
          c3: "#ab76ff",
          c4: "#64defa",
        }}
      />
      {["待机", "倾听", "回复"][i]}
    </button>
  );
}
export { AI_STATE_MOTION, SiriOrbSurface, Demo as default };
