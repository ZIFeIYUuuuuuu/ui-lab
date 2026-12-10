/*
MIT License

Copyright (c) 2023 Jordan-Gilliam

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
*/
import React from "react";
import { useState as useCounter } from "react";
import { motion } from "motion/react";
import { clsx as cn } from "clsx";
function SpeechBubbleRoot({ className, ...props }) {
  return (
    <div
      data-slot="speech-bubble"
      className={cn("mr-12", className)}
      {...props}
    />
  );
}
function SpeechBubbleBody({ className, ...props }) {
  return (
    <div
      data-slot="speech-bubble-body"
      className={cn(
        "relative flex w-fit items-center rounded-full bg-foreground px-6 py-6 text-background transition-colors lg:px-10 lg:py-5",
        className,
      )}
      {...props}
    />
  );
}
function SpeechBubbleTail({ className, ...props }) {
  return (
    <svg
      data-slot="speech-bubble-tail"
      aria-hidden="true"
      className={cn(
        "absolute right-[-17px] bottom-0 h-6 -rotate-5 transition-colors md:right-[-7px] md:h-auto lg:right-[-9px]",
        className,
      )}
      fill="none"
      focusable="false"
      height="45"
      viewBox="0 0 53 45"
      width="53"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        className="fill-foreground transition-colors"
        d="M44 0H0V0C0 24.8528 20.1472 45 45 45H53V45C47.1396 36.535 44 26.4842 44 16.1886V0Z"
      />
    </svg>
  );
}
function SpeechBubbleText({ className, ...props }) {
  return (
    <h1
      data-slot="speech-bubble-text"
      className={cn(
        "relative text-balance font-semibold text-background text-base leading-[0.9] tracking-[-0.06em] md:text-2xl lg:text-[2rem]",
        className,
      )}
      {...props}
    />
  );
}
function SpeechBubbleCursor({ className, ...props }) {
  return (
    <div
      data-slot="speech-bubble-cursor"
      className={cn(
        "relative ml-2 hidden h-6 w-4 animate-pulse bg-muted-foreground md:block",
        className,
      )}
      {...props}
    />
  );
}
function SpeechBubble({ children, className, showCursor = true }) {
  return (
    <SpeechBubbleRoot className={className}>
      <SpeechBubbleBody>
        <SpeechBubbleTail />
        <SpeechBubbleText>{children}</SpeechBubbleText>
        {showCursor ? <SpeechBubbleCursor /> : null}
      </SpeechBubbleBody>
    </SpeechBubbleRoot>
  );
}
export {
  SpeechBubble,
  SpeechBubbleRoot,
  SpeechBubbleBody,
  SpeechBubbleTail,
  SpeechBubbleText,
  SpeechBubbleCursor,
};
export default function Demo() {
  const [count, setCount] = useCounter(0);
  const next = () => setCount((value) => value + 1);
  return (
    <>
      <style>
        {
          "button{cursor:pointer}button:focus-visible{outline:2px solid #457cde;outline-offset:4px}[data-slot=speech-bubble]{margin:0}[data-slot=speech-bubble-body]{background:#daebff;color:#294e79;padding:16px 22px}[data-slot=speech-bubble-tail]{fill:#daebff;width:30px;height:26px;right:-6px}[data-slot=speech-bubble-text]{font-size:18px;letter-spacing:0}.chat{display:grid;justify-items:center;gap:18px}.chat button{background:#344c76;color:white;border-radius:30px;padding:8px 20px}"
        }
      </style>
      <div className="chat">
        {count > 0 && (
          <motion.div
            key={count}
            initial={{ scale: 0.6, y: 10 }}
            animate={{ scale: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 18 }}
          >
            <SpeechBubble showCursor={false}>
              {count % 2
                ? "\u6162\u4E00\u70B9\uFF0C\u4E5F\u6CA1\u5173\u7CFB\u3002"
                : "\u6362\u4E2A\u89D2\u5EA6\u770B\u770B\u3002"}
            </SpeechBubble>
          </motion.div>
        )}
        <button onClick={next}>
          {count ? "\u6362\u4E2A\u63D0\u793A" : "\u67E5\u770B\u63D0\u793A"}
        </button>
      </div>
    </>
  );
}
