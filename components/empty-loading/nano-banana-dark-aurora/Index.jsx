import React, { useState } from "react";
import { motion } from "motion/react";

function Art({ tone = 0 }) {
  const id = React.useId();
  const [sky, haze, ridge, water] = [
    ["#94bbec", "#f3eee4", "#738fb1", "#344f70"],
    ["#eb9b93", "#fff1c8", "#bb7f90", "#624964"],
    ["#152849", "#747ca8", "#474f83", "#212d50"],
  ][tone];
  return (
    <svg
      aria-hidden="true"
      className="w-full h-full"
      viewBox="0 0 400 240"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id={id} x2=".2" y2="1">
          <stop stopColor={sky} />
          <stop offset="1" stopColor={haze} />
        </linearGradient>
      </defs>
      <rect width="400" height="240" fill={"url(#" + id + ")"} />
      <circle cx={248 - tone * 24} cy="68" r="26" fill="#fff8e3" />
      {tone === 2 &&
        Array.from({ length: 32 }, (_, i) => (
          <circle
            key={i}
            cx={(i * 83) % 400}
            cy={(i * 31) % 92}
            r={i % 3 === 0 ? 1.4 : 0.7}
            fill="white"
          />
        ))}
      <path
        d="M0 141 80 98 105 107 168 60 235 126 291 91 400 145V240H0Z"
        fill={ridge}
      />
      <path d="m123 96 45-36 30 29-23-12-10 6-4-7Z" fill="#fff" opacity=".76" />
      <path
        d="M0 124Q50 112 122 151T271 145Q340 110 400 122V240H0Z"
        fill={water}
      />
      <path
        d="M0 158Q109 147 180 160T400 150V240H0Z"
        fill={"url(#" + id + ")"}
      />
      <path
        d="M0 174Q91 160 158 175T280 176Q185 185 138 181T0 193ZM400 184Q307 179 214 201T0 215V240H400Z"
        fill={water}
        opacity=".72"
      />
    </svg>
  );
}

const primary =
  "cursor-pointer rounded-full bg-[#1a73e8] px-3 py-1.5 text-xs text-white";

export default function NanoBananaDarkAuroraGen() {
  const [run, setRun] = useState(0);
  const [step, setStep] = useState(0);
  React.useEffect(() => {
    const timers = [850, 1750, 2600].map((ms, index) =>
      setTimeout(() => setStep(index + 1), ms),
    );
    return () => timers.forEach(clearTimeout);
  }, [run]);
  return (
    <section className="relative overflow-hidden rounded-3xl p-[2px]">
      <motion.div
        className="absolute -inset-full"
        style={{
          background: "conic-gradient(#4285f4,#171c36,#c58af9,#f28b82,#4285f4)",
        }}
        animate={{ rotate: 360 }}
        transition={{ duration: 9, repeat: Infinity, ease: "linear" }}
      />
      <div className="relative flex items-center gap-5 rounded-[22px] p-4 bg-[#151c30]">
        <div
          className="relative aspect-square overflow-hidden rounded-2xl"
          style={{ width: "min(49vh,36vw,215px)" }}
        >
          <motion.div
            key={run}
            className="absolute inset-0"
            initial={{ filter: "blur(28px)", scale: 1.12 }}
            animate={step === 3 ? { filter: "blur(0px)", scale: 1 } : {}}
            transition={{ duration: 0.85 }}
          >
            <Art tone={2} />
          </motion.div>
          <motion.div
            key={"mist" + run}
            className="absolute -inset-6 blur-xl"
            style={{
              background:
                "radial-gradient(at 20% 30%,#4285f4,transparent 60%),radial-gradient(at 80% 65%,#c58af9,transparent 55%),linear-gradient(125deg,transparent,#fce8e6aa,transparent)",
            }}
            animate={{
              x: [-15, 15, -15],
              y: [5, -12, 5],
              opacity: step === 3 ? 0 : 0.85,
            }}
            transition={{
              x: { duration: 3, repeat: Infinity },
              y: { duration: 2, repeat: Infinity },
              opacity: { duration: 0.8 },
            }}
          />
        </div>
        <div>
          <motion.div
            className="text-3xl text-[#8baaf6]"
            animate={{ scale: [0.85, 1.1, 0.85] }}
            transition={{ duration: 1.7, repeat: Infinity }}
          >
            ✦
          </motion.div>
          <motion.p
            key={step}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="my-3 text-sm"
          >
            {
              ["正在构思画面…", "正在生成图像…", "细节精修中…", "画面已生成"][
                step
              ]
            }
          </motion.p>
          <button
            className={primary}
            onClick={() => {
              setStep(0);
              setRun(run + 1);
            }}
          >
            重新生成
          </button>
        </div>
      </div>
    </section>
  );
}
