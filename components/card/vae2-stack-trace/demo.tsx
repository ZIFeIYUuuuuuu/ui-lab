import React from "react";
import {
  StackTrace,
  StackTraceHeader,
  StackTraceError,
  StackTraceErrorType,
  StackTraceErrorMessage,
  StackTraceExpandButton,
  StackTraceContent,
  StackTraceFrames,
} from "./index";

export default function Demo() {
  return (
    <StackTrace trace={new Error("Current call stack").stack!}>
      <StackTraceHeader>
        <StackTraceError>
          <StackTraceErrorType />
          <StackTraceErrorMessage />
        </StackTraceError>
        <StackTraceExpandButton />
      </StackTraceHeader>
      <StackTraceContent maxHeight={150}>
        <StackTraceFrames />
      </StackTraceContent>
    </StackTrace>
  );
}
