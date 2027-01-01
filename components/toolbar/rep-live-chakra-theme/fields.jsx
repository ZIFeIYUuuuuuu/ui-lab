import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Check, ChevronDown, ChevronUp, Pipette } from "lucide-react";
import { HexAlphaColorPicker } from "react-colorful";

const limit = (value, min, max) => Math.max(min, Math.min(max, value));
export const themes = {
  Pale: { face: "sans-serif", text: "#212529", middle: "#4361EE", link: "#7209B7" },
  Soft: { face: "Inter", text: "#ADB5BD", middle: "#7209B7", link: "#F72585" },
  Bold: { face: "Poppins", text: "#4361EE", middle: "#F72585", link: "#3A0CA3" },
  Vivid: { face: "Montserrat", text: "#F72585", middle: "#3A0CA3", link: "#4361EE" },
};
const themeNames = Object.keys(themes);
function Chips({ name }) {
  const palette = themes[name];
  return (
    <span aria-hidden="true" className="property-chips">
      {[palette.text, palette.middle, palette.link].map((color) => (
        <i key={color} style={{ backgroundColor: color }} />
      ))}
    </span>
  );
}

function Floating({ trigger, close, label, children, options = false }) {
  const box = useRef(null);
  useLayoutEffect(() => {
    const popup = box.current;
    function align() {
      const anchor = trigger.current.getBoundingClientRect();
      const width = options ? anchor.width : Math.min(258, innerWidth - 16);
      popup.style.width = width + "px";
      const height = popup.offsetHeight;
      const top =
        anchor.bottom + 6 + height <= innerHeight - 6 ? anchor.bottom + 6 : anchor.top - height - 6;
      popup.style.left = limit(anchor.left, 6, innerWidth - 6 - width) + "px";
      popup.style.top = limit(top, 6, innerHeight - 6 - height) + "px";
    }
    align();
    window.addEventListener("resize", align);
    document.addEventListener("scroll", align, true);
    popup.querySelector('[aria-selected="true"],[role="slider"]')?.focus({ preventScroll: true });
    return () => {
      window.removeEventListener("resize", align);
      document.removeEventListener("scroll", align, true);
    };
  }, [options, trigger]);
  useEffect(() => {
    function outside(event) {
      if (!box.current.contains(event.target) && !trigger.current.contains(event.target)) close();
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [close, trigger]);
  return (
    <div
      role={options ? "listbox" : "dialog"}
      aria-label={label}
      ref={box}
      className="property-popup"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          close();
          trigger.current.focus({ preventScroll: true });
        }
        if (event.key === "Tab" && options) close();
      }}
    >
      {children}
    </div>
  );
}

export function ThemeSelect({ name, change }) {
  const trigger = useRef(null);
  const [open, setOpen] = useState(false);
  return (
    <div className="property-field theme-sampler">
      <span>Select theme</span>
      <button
        ref={trigger}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Select theme"
        onClick={() => setOpen(!open)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown") {
            event.preventDefault();
            setOpen(true);
          }
        }}
      >
        {name}
        <Chips name={name} />
        <ChevronDown size={15} />
      </button>
      {open && (
        <Floating options label="Themes" trigger={trigger} close={() => setOpen(false)}>
          {themeNames.map((choice, index) => (
            <button
              key={choice}
              type="button"
              role="option"
              aria-selected={choice === name}
              onClick={() => {
                change(choice);
                setOpen(false);
                trigger.current.focus({ preventScroll: true });
              }}
              onKeyDown={(event) => {
                if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
                event.preventDefault();
                const offset = event.key === "ArrowUp" ? -1 : 1;
                const next =
                  event.key === "Home"
                    ? 0
                    : event.key === "End"
                      ? themeNames.length - 1
                      : (index + offset + themeNames.length) % themeNames.length;
                event.currentTarget.parentElement.children[next].focus();
              }}
            >
              {choice === name && <Check size={14} />}
              {choice}
              <Chips name={choice} />
            </button>
          ))}
        </Floating>
      )}
    </div>
  );
}

export function ColorField({ label, color, change }) {
  const [draft, setDraft] = useState(color);
  const [open, setOpen] = useState(false);
  const trigger = useRef(null);
  useEffect(() => setDraft(color), [color]);
  const set = (value) => {
    const hex = value.toUpperCase();
    change(hex.length === 9 && hex.endsWith("FF") ? hex.slice(0, 7) : hex);
  };
  const valid = /^#[\da-f]{6}([\da-f]{2})?$/i;
  return (
    <div className="property-field side">
      <span>{label}</span>
      <div className="color-input">
        <input
          aria-label={label}
          spellCheck={false}
          value={draft}
          maxLength={9}
          onChange={(event) => {
            const value = event.target.value;
            setDraft(value);
            if (valid.test(value)) set(value);
          }}
          onBlur={() => setDraft(color)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              event.currentTarget.blur();
            }
          }}
        />
        <button
          type="button"
          ref={trigger}
          className="property-color"
          style={{ backgroundColor: color }}
          aria-label={"Choose " + label}
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        />
      </div>
      {open && (
        <Floating label={label + " picker"} trigger={trigger} close={() => setOpen(false)}>
          <HexAlphaColorPicker color={color} onChange={set} />
          <div className="picker-current">
            <i style={{ backgroundColor: color }} />
            <output>{color}</output>
            {window.EyeDropper && (
              <button
                type="button"
                aria-label="Pick screen color"
                onClick={async () => {
                  try {
                    const sample = await new window.EyeDropper().open();
                    set(sample.sRGBHex);
                  } catch (error) {
                    if (error.name !== "AbortError") trigger.current.focus();
                  }
                }}
              >
                <Pipette size={15} />
              </button>
            )}
          </div>
        </Floating>
      )}
    </div>
  );
}

export function Numeric({ label, value, change, min, max, step, unit }) {
  const [draft, setDraft] = useState(String(value));
  useEffect(() => setDraft(String(value)), [value]);
  const apply = (next) => change(limit(Number(next.toFixed(2)), min, max));
  return (
    <div className={"property-field " + (unit ? "side" : "")}>
      <span>{label}</span>
      <div className="numeric-value">
        {!unit && (
          <input
            type="range"
            aria-label={label + " slider"}
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(event) => apply(event.target.valueAsNumber)}
          />
        )}
        <div className="property-number">
          <input
            type="number"
            aria-label={label}
            min={min}
            max={max}
            step={step}
            value={draft}
            onChange={(event) => {
              const number = event.target.valueAsNumber;
              setDraft(event.target.value);
              if (Number.isFinite(number) && number >= min && number <= max) apply(number);
            }}
            onBlur={() => {
              if (draft === "") setDraft(String(value));
              else {
                const number = limit(Number(draft), min, max);
                apply(number);
                setDraft(String(number));
              }
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") event.currentTarget.blur();
            }}
          />
          {unit && (
            <>
              <small>{unit}</small>
              <div>
                <button
                  type="button"
                  aria-label={"Increase " + label}
                  onClick={() => apply(value + step)}
                >
                  <ChevronUp size={11} />
                </button>
                <button
                  type="button"
                  aria-label={"Decrease " + label}
                  onClick={() => apply(value - step)}
                >
                  <ChevronDown size={11} />
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function Fold({ title, children }) {
  const [open, toggle] = useState(true);
  return (
    <section className="property-group">
      <button
        type="button"
        className="property-disclosure"
        aria-expanded={open}
        onClick={() => toggle((value) => !value)}
      >
        <ChevronDown size={14} />
        {title}
      </button>
      {open && children}
    </section>
  );
}
