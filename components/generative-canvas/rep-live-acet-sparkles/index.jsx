import React from "react";

export default function Sparkles() {
  const ref = React.useRef(null);
  React.useEffect(() => {
    const ctx = ref.current.getContext("2d"),
      random = Math.random;
    const stars = Array.from({ length: 1000 }, () => [
      640 * random(),
      160 * random(),
      0.4 + 0.6 * random(),
      6.28 * random(),
      0.001 + 0.004 * random(),
    ]);
    let frame;
    function draw(t) {
      ctx.clearRect(0, 0, 640, 160);
      ctx.fillStyle = "white";
      for (const [x, y, r, phase, speed] of stars) {
        ctx.globalAlpha = 0.5 + 0.5 * Math.sin(phase + t * speed);
        ctx.beginPath();
        ctx.arc(x + Math.sin(t * 0.0004 + phase) * 4, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
        frame = requestAnimationFrame(draw);
    }
    draw(0);
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <div className="h-[40rem] w-full bg-black flex flex-col items-center justify-center overflow-hidden rounded-md">
      <h1 className="text-9xl font-bold text-center text-white relative z-20">
        Aceternity
      </h1>
      <div className="w-[40rem] h-40 relative">
        <div className="absolute inset-x-20 top-0 bg-gradient-to-r from-transparent via-indigo-500 to-transparent h-[2px] w-3/4 blur-sm"></div>
        <div className="absolute inset-x-20 top-0 bg-gradient-to-r from-transparent via-indigo-500 to-transparent h-px w-3/4"></div>
        <div className="absolute inset-x-60 top-0 bg-gradient-to-r from-transparent via-sky-500 to-transparent h-[5px] w-1/4 blur-sm"></div>
        <div className="absolute inset-x-60 top-0 bg-gradient-to-r from-transparent via-sky-500 to-transparent h-px w-1/4"></div>
        <canvas ref={ref} width="640" height="160" />
        <div className="absolute inset-0 bg-black [mask-image:radial-gradient(350px_200px_at_top,transparent_20%,white)]" />
      </div>
    </div>
  );
}
