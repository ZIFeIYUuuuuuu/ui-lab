/*
MIT License

Copyright (c) 2024 ibelick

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
app/page.tsx
*/
import * as React from "react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { createContext, useContext, useState, useId, useEffect } from "react";
import { cn } from "../../_shared/cn.js";
const DisclosureContext = createContext(void 0);
function DisclosureProvider({
  children,
  open: openProp,
  onOpenChange,
  variants,
}) {
  const [internalOpenValue, setInternalOpenValue] = useState(openProp);
  useEffect(() => {
    setInternalOpenValue(openProp);
  }, [openProp]);
  const toggle = () => {
    const newOpen = !internalOpenValue;
    setInternalOpenValue(newOpen);
    if (onOpenChange) {
      onOpenChange(newOpen);
    }
  };
  return (
    <DisclosureContext.Provider
      value={{
        open: internalOpenValue,
        toggle,
        variants,
      }}
    >
      {children}
    </DisclosureContext.Provider>
  );
}
function useDisclosure() {
  const context = useContext(DisclosureContext);
  if (!context) {
    throw new Error("useDisclosure must be used within a DisclosureProvider");
  }
  return context;
}
export function Disclosure({
  open: openProp = false,
  onOpenChange,
  children,
  className,
  transition,
  variants,
}) {
  return (
    <MotionConfig transition={transition}>
      <div className={className}>
        <DisclosureProvider
          open={openProp}
          onOpenChange={onOpenChange}
          variants={variants}
        >
          {React.Children.toArray(children)[0]}
          {React.Children.toArray(children)[1]}
        </DisclosureProvider>
      </div>
    </MotionConfig>
  );
}
export function DisclosureTrigger({ children, className }) {
  const { toggle, open } = useDisclosure();
  return (
    <>
      {React.Children.map(children, (child) => {
        return React.isValidElement(child)
          ? React.cloneElement(child, {
              onClick: toggle,
              role: "button",
              "aria-expanded": open,
              tabIndex: 0,
              onKeyDown: (e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  toggle();
                }
              },
              className: cn(className, child.props.className),
              ...child.props,
            })
          : child;
      })}
    </>
  );
}
export function DisclosureContent({ children, className }) {
  const { open, variants } = useDisclosure();
  const uniqueId = useId();
  const BASE_VARIANTS = {
    expanded: {
      height: "auto",
      opacity: 1,
    },
    collapsed: {
      height: 0,
      opacity: 0,
    },
  };
  const combinedVariants = {
    expanded: { ...BASE_VARIANTS.expanded, ...variants?.expanded },
    collapsed: { ...BASE_VARIANTS.collapsed, ...variants?.collapsed },
  };
  return (
    <div className={cn("overflow-hidden", className)}>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={uniqueId}
            initial="collapsed"
            animate="expanded"
            exit="collapsed"
            variants={combinedVariants}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
export default function Demo() {
  return (
    <Disclosure
      className="w-72 rounded-2xl border border-slate-200 bg-white shadow-sm"
      transition={{ type: "spring", stiffness: 250, damping: 28 }}
    >
      <DisclosureTrigger>
        <button className="group flex w-full items-center justify-between p-5 font-semibold">
          交付详情
          <span className="text-[#1a73e8] transition-transform group-aria-expanded:rotate-180">
            ⌄
          </span>
        </button>
      </DisclosureTrigger>
      <DisclosureContent>
        <p className="px-5 pb-5 text-sm text-slate-600">
          包含可编辑源文件、预览图和本次更新说明。
        </p>
      </DisclosureContent>
    </Disclosure>
  );
}
