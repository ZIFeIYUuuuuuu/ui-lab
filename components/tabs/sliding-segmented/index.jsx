import React, { useId, useState, useSyncExternalStore } from "react";
import { LayoutGroup, motion } from "motion/react";
import "./styles.css";

const preference = "(prefers-reduced-motion: reduce)";
function subscribeToMotionPreference(notify) {
  const query = window.matchMedia(preference);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
}

export default function SlidingSegmented({
  label,
  items,
  defaultValue,
  value,
  onValueChange,
}) {
  const group = useId();
  const reduce = useSyncExternalStore(
    subscribeToMotionPreference,
    () => window.matchMedia(preference).matches,
    () => true,
  );
  const [localValue, setLocalValue] = useState(defaultValue);
  const requested = value ?? localValue;
  const selected = items.some((item) => item.id === requested)
    ? requested
    : items[0]?.id;

  function select(id) {
    if (selected === id) return;
    if (value === undefined) setLocalValue(id);
    onValueChange?.(id);
  }

  function navigate(event, index) {
    const count = items.length;
    const next = {
      ArrowLeft: (index + count - 1) % count,
      ArrowRight: (index + 1) % count,
      Home: 0,
      End: count - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    event.currentTarget.parentElement.children[next].focus();
    select(items[next].id);
  }

  return (
    <LayoutGroup id={group}>
      <div className="ss-list" role="tablist" aria-label={label}>
        {items.map(({ id, label: text }, index) => (
          <button
            key={id}
            type="button"
            role="tab"
            className="ss-tab"
            id={`${group}-tab-${id}`}
            aria-controls={`${group}-panel-${id}`}
            aria-selected={id === selected}
            tabIndex={id === selected ? 0 : -1}
            onClick={() => select(id)}
            onKeyDown={(event) => navigate(event, index)}
          >
            {id === selected &&
              (reduce ? (
                <span aria-hidden="true" className="ss-pill" />
              ) : (
                <motion.span
                  aria-hidden="true"
                  className="ss-pill"
                  layoutId="selection"
                  style={{ borderRadius: 9999 }}
                  transition={{ type: "spring", stiffness: 520, damping: 38 }}
                />
              ))}
            <span className="ss-label">{text}</span>
          </button>
        ))}
      </div>
      {items.map(({ id, content }) => (
        <div
          key={id}
          className="ss-panel"
          role="tabpanel"
          tabIndex={0}
          hidden={id !== selected}
          id={`${group}-panel-${id}`}
          aria-labelledby={`${group}-tab-${id}`}
        >
          {content}
        </div>
      ))}
    </LayoutGroup>
  );
}
