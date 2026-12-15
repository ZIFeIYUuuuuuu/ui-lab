"use client";

import { useEffect, useState } from "react";

import { cn } from "../../_shared/cn.js";

const getTime = () => {
  const now = new Date();
  const hours = now.getHours();
  const minutes = now.getMinutes();

  return {
    hoursTens: Math.floor(hours / 10),
    hoursOnes: hours % 10,
    minutesTens: Math.floor(minutes / 10),
    minutesOnes: minutes % 10,
  };
};

export default function ClockWithPhoto({ className }: { className?: string }) {
  const [time, setTime] = useState(getTime);

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;
    const updateTime = () => {
      const now = new Date();
      const secondsUntilNextMinute = 60 - now.getSeconds();
      setTime(getTime());
      timeout = setTimeout(updateTime, secondsUntilNextMinute * 1000);
    };

    timeout = setTimeout(updateTime, 0);

    return () => clearTimeout(timeout);
  }, []);

  return (
    <div
      className={cn(
        "group/clock relative size-52 overflow-hidden rounded-4xl [corner-shape:squircle] shadow-[0_0_0_1px_rgb(0_0_0/0.04),0_1px_1px_rgb(0_0_0/0.03),0_4px_8px_-2px_rgb(0_0_0/0.05),0_16px_32px_-12px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.08),inset_0_1px_0_rgb(255_255_255/0.08),0_16px_32px_-12px_rgb(0_0_0/0.6)]",
        className,
      )}
    >
      <img
        src={new URL('./assets/background.jpg', import.meta.url).href}
        alt="Background"
        className="size-full object-cover transition-all group-hover/clock:scale-105 group-hover/clock:blur-[1px]"
      />
      <img
        src={new URL('./assets/jumping-man.png', import.meta.url).href}
        alt="Portrait"
        className="absolute left-0 top-0 z-20 mt-2 h-48 w-44 p-2 transition-[translate,opacity] duration-500 ease-out group-hover/clock:-translate-x-full group-hover/clock:opacity-0"
      />
      <div className="absolute right-4 top-0 z-10 flex h-full w-fit flex-col items-center justify-center text-[96px] font-semibold leading-none tabular-nums tracking-tighter text-white transition-[right] duration-500 group-hover/clock:right-1/4">
        <div className="flex">
          <div>{time.hoursTens}</div>
          <div>{time.hoursOnes}</div>
        </div>
        <div className="flex">
          <div>{time.minutesTens}</div>
          <div>{time.minutesOnes}</div>
        </div>
      </div>
    </div>
  );
}
