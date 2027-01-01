import React from "react";
"use client";
import { composeRenderProps } from "react-aria-components/composeRenderProps";
import { ProgressBar } from "react-aria-components/ProgressBar";
export function ProgressCircle(props) {
  let strokeWidth = 4;
  let radius = `calc(50% - ${strokeWidth / 2}px)`;
  return <ProgressBar
    {...props}
    style={composeRenderProps(props.style, (style) => ({
      ...style,
      width: props.size || 16,
      height: props.size || 16
    }))}
  >
      {({ percentage, isIndeterminate }) => <>
          <svg fill="none" width="100%" height="100%" viewBox="0 0 32 32">
            <circle
    cx="50%"
    cy="50%"
    r={radius}
    stroke="var(--highlight-pressed)"
    strokeWidth={strokeWidth}
  />
            <circle
    cx="50%"
    cy="50%"
    r={radius}
    stroke="var(--highlight-background)"
    strokeWidth={strokeWidth}
    pathLength="100"
    strokeDasharray="100 200"
    strokeDashoffset={100 - (isIndeterminate || percentage == null ? 25 : percentage)}
    strokeLinecap="round"
    style={{
      rotate: "-90deg",
      transformOrigin: "center center"
    }}
  >
              {isIndeterminate && <animateTransform
    attributeName="transform"
    type="rotate"
    dur="0.75s"
    values="0;360"
    repeatCount="indefinite"
  />}
            </circle>
          </svg>
        </>}
    </ProgressBar>;
}
