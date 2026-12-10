/*
MIT License

Copyright (c) 2023 Jordan-Gilliam

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
*/
import React from "react";
import { useState as useCounter } from "react";
import { useEffect, useRef, useState } from "react";
function EnhancedGlowingButton({
  href,
  text,
  glowColor = "#FFAA81",
  textColor = "black",
  backgroundColor = "#d1d1d1",
}) {
  const [isHovering, setIsHovering] = useState(false);
  const [glowPosition, setGlowPosition] = useState(0);
  const buttonRef = useRef(null);
  useEffect(() => {
    const handleMouseMove = (event) => {
      if (!buttonRef.current || !isHovering) return;
      const rect = buttonRef.current.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const buttonWidth = rect.width;
      const percentage = (x / buttonWidth) * 100;
      setGlowPosition(percentage);
    };
    if (isHovering) {
      window.addEventListener("mousemove", handleMouseMove);
    }
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, [isHovering]);
  return (
    <div className="relative z-10 inline-flex items-center">
      <div
        className="border-button-light-blur absolute top-1/2 left-1/2 h-[calc(100%+9px)] w-[calc(100%+9px)] -translate-x-1/2 -translate-y-1/2 rounded-full will-change-transform"
        style={{ opacity: 1 }}
      >
        <div className="border-button-light relative h-full w-full rounded-full" />
      </div>
      <div
        className="border-button-light-blur absolute top-1/2 left-1/2 h-[calc(100%+9px)] w-[calc(100%+9px)] -translate-x-1/2 -translate-y-1/2 scale-x-[-1] transform rounded-full will-change-transform"
        style={{ opacity: 0 }}
      >
        <div className="border-button-light relative h-full w-full rounded-full" />
      </div>
      <button
        ref={buttonRef}
        onClick={href}
        className={`text-12 border-primary/20 from-background to-muted/50 relative z-10 flex h-10 items-center justify-center space-x-1 overflow-hidden rounded-full border bg-gradient-to-br px-16 font-bold -tracking-[0.015em] uppercase transition-all duration-200 sm:pr-[52px] sm:pl-[59px]`}
        style={{ backgroundColor }}
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
      >
        <div
          className="pointer-events-none absolute -z-10 flex w-[204px] items-center justify-center"
          style={{
            transform: `translateX(calc(${glowPosition}% - 102px)) translateZ(0px)`,
            opacity: isHovering ? 1 : 0,
            transition: "opacity 0.2s ease-in-out, transform 0.1s ease-out",
          }}
        >
          <div
            className="absolute top-1/2 h-[121px] w-[121px] -translate-y-1/2"
            style={{
              background: `radial-gradient(50% 50% at 50% 50%, #FFFFF5 3.5%, ${glowColor} 26.5%, #cbdcff 37.5%, rgba(155,190,255,0.50) 49%, rgba(210,106,58,0.00) 92.5%)`,
            }}
          />
          <div
            className="absolute top-1/2 h-[103px] w-[204px] -translate-y-1/2 blur-[5px]"
            style={{
              background: `radial-gradient(43.3% 44.23% at 50% 49.51%, #FFFFF7 29%, #e6efff 48.5%, #b2d0ff 60.71%, rgba(214,211,210,0.00) 100%)`,
            }}
          />
        </div>
        <span style={{ color: textColor }}>{text}</span>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 17 9"
          className="h-[9px] w-[17px]"
          style={{ color: textColor }}
        >
          <path
            fill="currentColor"
            fillRule="evenodd"
            d="m12.495 0 4.495 4.495-4.495 4.495-.99-.99 2.805-2.805H0v-1.4h14.31L11.505.99z"
            clipRule="evenodd"
          />
        </svg>
      </button>
    </div>
  );
}
export default function Demo() {
  const [count, setCount] = useCounter(0);
  const next = () => setCount((value) => value + 1);
  return (
    <>
      <style>
        {
          "button{cursor:pointer}button:focus-visible{outline:2px solid #457cde;outline-offset:4px}button{border-color:#ccd9ef;box-shadow:0 2px 6px #7290ba19}button:hover{box-shadow:0 0 15px #93bcff77}"
        }
      </style>
      <EnhancedGlowingButton
        href={next}
        text={
          count % 2
            ? "\u5DF2\u5F00\u542F\u5FAE\u5149"
            : "\u5F00\u542F\u5FAE\u5149"
        }
        glowColor="#9dbfff"
        textColor="#334a71"
        backgroundColor={count % 2 ? "#dfeaff" : "white"}
      />
    </>
  );
}
