import React from "react";
import "./styles.css";

export function HoverFillAction({
  variant = "secondary",
  children,
  className = "",
  ...props
}) {
  return (
    <button
      type="button"
      className={`hf-action ${className}`}
      data-variant={variant}
      {...props}
    >
      <span>{children}</span>
    </button>
  );
}

// The primary action occupies its own slot; supporting actions remain quieter.
export default function HoverFillGroup({ label, actions = [], primary }) {
  return (
    <div className="hf-group" role="group" aria-label={label}>
      {actions.map(({ id, label: text, variant, ...props }) => (
        <HoverFillAction
          key={id}
          variant={variant === "primary" ? "secondary" : variant}
          {...props}
        >
          {text}
        </HoverFillAction>
      ))}
      <HoverFillAction
        variant="primary"
        disabled={primary.disabled}
        onClick={primary.onClick}
      >
        {primary.label}
      </HoverFillAction>
    </div>
  );
}
