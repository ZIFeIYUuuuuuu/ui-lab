"use client";

import { useEffect } from "react";

const playbackRate = 0.85;
const scanStart = 112;
const scanEnd = 580;
const dotArrival = 740;
const scanEase = "cubic-bezier(.65, .03, .24, 1)";
const settleEase = "cubic-bezier(.22, 1, .36, 1)";
const mint = "#30e8bf";
const orange = "#ff8235";

// The detached dot is the 62 × 62 px top-right corner of the supplied wordmark.
const dotLeft = 1046;
const dotSize = 62;

const atSpeed = (ms: number) => ms / playbackRate;

function translateAndScale(x: number, y: number, scale: number) {
  return `translate3d(${x}px, ${y}px, 0) scale(${scale})`;
}

export function HomeOpeningMotion() {
  useEffect(() => {
    const root = document.documentElement;
    let disposed = false;
    const isActive = () => !disposed && root.hasAttribute("data-home-opening-active");
    if (!isActive()) return;

    const finish = () => {
      if (isActive()) window.dispatchEvent(new Event("moyag-opening-finished"));
    };
    const opening = document.querySelector<HTMLElement>("[data-home-opening]");
    const backdrop = opening?.querySelector<HTMLElement>("[data-opening-backdrop]");
    const lockup = opening?.querySelector<HTMLElement>("[data-opening-lockup]");
    const reveal = opening?.querySelector<HTMLElement>("[data-opening-reveal]");
    const ink = opening?.querySelector<HTMLElement>("[data-opening-ink]");
    const dot = opening?.querySelector<HTMLElement>("[data-opening-dot]");
    if (!backdrop || !lockup || !reveal || !ink || !dot || typeof dot.animate !== "function") {
      finish();
      return;
    }

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const animations: Animation[] = [];
    let frame = 0;
    let previousPosition = "";

    const play = (logo: HTMLImageElement) => {
      const viewportWidth = root.clientWidth;
      const width = Math.min(viewportWidth * .76, 600);
      const scale = width / logo.naturalWidth;
      const height = logo.naturalHeight * scale;
      const center = translateAndScale((viewportWidth - width) / 2, (innerHeight - height) / 2, 1);
      const pointSize = dotSize * scale;
      const pointLeft = dotLeft * scale;
      const pointStart = -pointSize / 2;
      const scanY = height * .54 - pointSize / 2;
      const scanRight = width * .934 - pointSize / 2;

      const image = `url("${logo.currentSrc || logo.src}")`;
      const cutX = `${100 * dotLeft / logo.naturalWidth}%`;
      const cutY = `${100 * dotSize / logo.naturalHeight}%`;
      ink.style.backgroundImage = image;
      ink.style.clipPath = `polygon(0 0, ${cutX} 0, ${cutX} ${cutY}, 100% ${cutY}, 100% 100%, 0 100%)`;
      dot.style.width = `${pointSize}px`;
      dot.style.maskImage = image;
      dot.style.maskSize = `${width}px ${height}px`;
      dot.style.maskPosition = `${-pointLeft}px 0`;
      lockup.style.width = `${width}px`;
      lockup.style.height = `${height}px`;
      lockup.style.transform = center;

      const point = dot.animate([
        { offset: 0, transform: translateAndScale(pointStart, scanY, .18), backgroundColor: mint, opacity: 0, easing: settleEase },
        { offset: scanStart / dotArrival, transform: translateAndScale(pointStart, scanY, .78), backgroundColor: mint, opacity: 1, easing: scanEase },
        { offset: scanEnd / dotArrival, transform: translateAndScale(scanRight, scanY, .84), backgroundColor: orange, opacity: 1, easing: "ease-out" },
        { offset: 672 / dotArrival, transform: translateAndScale(pointLeft + pointSize * .13, height * .12, 1.03), backgroundColor: orange, opacity: 1, easing: settleEase },
        { offset: 1, transform: translateAndScale(pointLeft, 0, 1), backgroundColor: orange, opacity: 1 },
      ], { duration: atSpeed(dotArrival), fill: "both" });

      const revealDuration = 590;
      animations.push(
        point,
        reveal.animate([
          { clipPath: "inset(0 100% 0 0)", easing: scanEase },
          { offset: (scanEnd - scanStart) / revealDuration, clipPath: "inset(0 6.6% 0 0)", easing: "ease-out" },
          { clipPath: "inset(0 0% 0 0)" },
        ], { delay: atSpeed(scanStart), duration: atSpeed(revealDuration), fill: "both" }),
        backdrop.animate([{ opacity: 1 }, { opacity: 0 }], {
          delay: atSpeed(700),
          duration: atSpeed(410),
          easing: "ease-in-out",
          fill: "both",
        }),
      );
      lockup.style.visibility = "visible";

      // Read the nav position at handoff, after the homepage and account state have rendered.
      void point.finished.then(() => {
        if (!isActive()) return;
        const target = logo.getBoundingClientRect();
        if (location.pathname !== "/" || !logo.isConnected || target.width === 0 || target.top < 0) {
          finish();
          return;
        }
        const destination = translateAndScale(target.x, target.y, target.width / width);
        const docking = lockup.animate([{ transform: center }, { transform: destination }], {
          duration: atSpeed(420),
          easing: settleEase,
          fill: "both",
        });
        animations.push(docking);
        void docking.finished.then(finish, () => {});
      }, () => {});
    };

    const waitForHome = () => {
      if (!isActive()) return;
      if (location.pathname !== "/") {
        finish();
        return;
      }

      const logo = document.querySelector<HTMLImageElement>('[data-opening-destination="word"]');
      if (logo?.complete && logo.naturalWidth === 0) {
        finish();
        return;
      }
      const box = logo?.getBoundingClientRect();
      if (logo?.complete && box && box.width > 0 && box.top >= 0 &&
        document.fonts.status === "loaded" && document.querySelector("[data-home-hero] textarea")) {
        const position = [box.x, box.y, box.width].map(value => Math.round(value * 4)).join(":");
        if (position === previousPosition) {
          play(logo);
          return;
        }
        previousPosition = position;
      } else {
        previousPosition = "";
      }
      frame = requestAnimationFrame(waitForHome);
    };

    const cleanup = () => {
      disposed = true;
      cancelAnimationFrame(frame);
      for (const animation of animations) animation.cancel();
      lockup.style.visibility = "";
      window.removeEventListener("resize", finish);
      window.removeEventListener("popstate", finish);
      window.removeEventListener("moyag-opening-ended", cleanup);
      motion.removeEventListener("change", finish);
    };

    if (motion.matches) {
      finish();
      return;
    }
    window.addEventListener("resize", finish);
    window.addEventListener("popstate", finish);
    window.addEventListener("moyag-opening-ended", cleanup);
    motion.addEventListener("change", finish);
    frame = requestAnimationFrame(waitForHome);
    return cleanup;
  }, []);

  return null;
}
