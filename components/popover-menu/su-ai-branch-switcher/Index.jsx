import React from "react";
/* MIT License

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
import { cn } from "../../_shared/cn.js";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
const SPRING_DEFAULT = {
  bounce: 0.1,
  duration: 0.25,
  type: "spring",
};
const SPRING_SNAPPY = {
  bounce: 0,
  duration: 0.2,
  type: "spring",
};
const AIBranchContext = createContext(null);
const useAIBranch = () => {
  const context = useContext(AIBranchContext);
  if (!context) {
    throw new Error("AIBranch components must be used within AIBranch");
  }
  return context;
};
export const AIBranch = ({
  defaultBranch = 0,
  onBranchChange,
  className,
  ...props
}) => {
  const [currentBranch, setCurrentBranch] = useState(defaultBranch);
  const [branches, setBranches] = useState([]);
  const handleBranchChange = (newBranch) => {
    setCurrentBranch(newBranch);
    onBranchChange?.(newBranch);
  };
  const goToPrevious = () => {
    const newBranch =
      currentBranch > 0 ? currentBranch - 1 : branches.length - 1;
    handleBranchChange(newBranch);
  };
  const goToNext = () => {
    const newBranch =
      currentBranch < branches.length - 1 ? currentBranch + 1 : 0;
    handleBranchChange(newBranch);
  };
  const contextValue = {
    branches,
    currentBranch,
    goToNext,
    goToPrevious,
    setBranches,
    totalBranches: branches.length,
  };
  return (
    <AIBranchContext.Provider value={contextValue}>
      <div
        className={cn("grid w-full gap-2 [&>div]:pb-0", className)}
        {...props}
      />
    </AIBranchContext.Provider>
  );
};
export const AIBranchMessages = ({ children }) => {
  const { currentBranch, setBranches, branches } = useAIBranch();
  const shouldReduceMotion = useReducedMotion();
  const childrenArray = useMemo(
    () => (Array.isArray(children) ? children : [children]),
    [children],
  );
  useEffect(() => {
    if (branches.length !== childrenArray.length) {
      setBranches(childrenArray);
    }
  }, [childrenArray, branches, setBranches]);
  return childrenArray
    .map((branch, pos) => ({ branch, id: `branch-${pos}`, pos }))
    .map(({ branch, id, pos }) => (
      <motion.div
        animate={
          shouldReduceMotion
            ? { opacity: pos === currentBranch ? 1 : 0 }
            : {
                display: pos === currentBranch ? "block" : "none",
                opacity: pos === currentBranch ? 1 : 0,
                y: pos === currentBranch ? 0 : 10,
              }
        }
        className={cn(
          "grid gap-2 [&>div]:pb-0",
          pos === currentBranch ? "block" : "hidden",
        )}
        initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
        key={`${id}-${currentBranch}`}
        transition={shouldReduceMotion ? { duration: 0 } : SPRING_DEFAULT}
      >
        {branch}
      </motion.div>
    ));
};
export const AIBranchSelector = ({ className, from, ...props }) => {
  const { totalBranches } = useAIBranch();
  if (totalBranches <= 1) {
    return null;
  }
  return (
    <div
      className={cn(
        "flex items-center gap-2 self-end px-10",
        from === "assistant" ? "justify-start" : "justify-end",
        className,
      )}
      {...props}
    />
  );
};
export const AIBranchPrevious = ({ className, children }) => {
  const { goToPrevious, totalBranches } = useAIBranch();
  const shouldReduceMotion = useReducedMotion();
  return (
    <motion.button
      aria-label="Previous branch"
      className={cn(
        "size-7 shrink-0 cursor-pointer rounded-full text-muted-foreground transition-colors",
        "hover:bg-muted hover:text-foreground disabled:hover:bg-transparent disabled:hover:text-muted-foreground",
        "disabled:cursor-not-allowed disabled:opacity-50",
        "flex items-center justify-center",
        className,
      )}
      disabled={totalBranches <= 1}
      onClick={goToPrevious}
      transition={shouldReduceMotion ? { duration: 0 } : SPRING_SNAPPY}
      type="button"
      whileHover={
        shouldReduceMotion || totalBranches <= 1 ? {} : { scale: 1.05 }
      }
      whileTap={shouldReduceMotion ? {} : { scale: 0.95 }}
    >
      {children ?? <ChevronLeftIcon size={14} />}
    </motion.button>
  );
};
export const AIBranchNext = ({ className, children }) => {
  const { goToNext, totalBranches } = useAIBranch();
  const shouldReduceMotion = useReducedMotion();
  return (
    <motion.button
      aria-label="Next branch"
      className={cn(
        "size-7 shrink-0 cursor-pointer rounded-full text-muted-foreground transition-colors",
        "hover:bg-muted hover:text-foreground disabled:hover:bg-transparent disabled:hover:text-muted-foreground",
        "disabled:cursor-not-allowed disabled:opacity-50",
        "flex items-center justify-center",
        className,
      )}
      disabled={totalBranches <= 1}
      onClick={goToNext}
      transition={shouldReduceMotion ? { duration: 0 } : SPRING_SNAPPY}
      type="button"
      whileHover={
        shouldReduceMotion || totalBranches <= 1 ? {} : { scale: 1.05 }
      }
      whileTap={shouldReduceMotion ? {} : { scale: 0.95 }}
    >
      {children ?? <ChevronRightIcon size={14} />}
    </motion.button>
  );
};
export const AIBranchPage = ({ className }) => {
  const { currentBranch, totalBranches } = useAIBranch();
  return (
    <span
      className={cn(
        "font-medium text-muted-foreground text-xs tabular-nums",
        className,
      )}
    >
      {currentBranch + 1} / {totalBranches}
    </span>
  );
};
export default function Demo() {
  return (
    <AIBranch className="rounded-2xl bg-white p-5 shadow-sm">
      <AIBranchMessages>
        {[
          "沿河步行，观察街区的色彩。",
          "带上速写本，记录建筑的轮廓。",
          "从老街出发，寻找午后的光影。",
        ].map((t) => (
          <p key={t}>{t}</p>
        ))}
      </AIBranchMessages>
      <AIBranchSelector from="assistant">
        <AIBranchPrevious />
        <AIBranchPage />
        <AIBranchNext />
      </AIBranchSelector>
    </AIBranch>
  );
}
