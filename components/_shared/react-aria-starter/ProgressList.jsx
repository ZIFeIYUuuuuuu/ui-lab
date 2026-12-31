import React from "react";
"use client";
import {
  ProgressList as RACProgressList,
  ProgressListItem as RACProgressListItem,
  ProgressListItemContent
} from "react-aria-components/ProgressList";
import { Check } from "lucide-react";
import "./ProgressList.css";
export function ProgressList(props) {
  return <RACProgressList {...props} />;
}
export function ProgressListItem({ children, ...props }) {
  return <RACProgressListItem {...props}>
      {({ isCompleted, stepNumber }) => <ProgressListItemContent>
          <span className="marker" aria-hidden>
            {isCompleted ? <Check size={14} /> : stepNumber}
          </span>
          <span className="label">{children}</span>
        </ProgressListItemContent>}
    </RACProgressListItem>;
}
