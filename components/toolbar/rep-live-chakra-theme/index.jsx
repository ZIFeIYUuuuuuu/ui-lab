import React, { useState } from "react";
import { RotateCcw, ArrowUpRight } from "lucide-react";
import { themes, ThemeSelect, ColorField, Numeric, Fold } from "./fields";
import photo from "./assets/cover.jpg";
import "./style.css";

const faces = {
  "sans-serif": "Sans-serif",
  Inter: "Inter",
  Poppins: "Poppins",
  Montserrat: "Montserrat",
  Georgia: "Georgia",
  Arial: "Arial",
  "Times New Roman": "Times New Roman",
};
function palette(name) {
  const { face, text, link } = themes[name];
  return { name, face, text, link, button: link, buttonText: "#FFFFFF", section: "#F8F9FA" };
}
const initial = {
  ...palette("Pale"),
  body: "#F8F9FA",
  width: 600,
  titleFace: "Georgia",
  titleWeight: 400,
  titleColor: "#353535",
  size: 32,
  spacing: 0,
  line: 1.5,
  align: "left",
  casing: "none",
};

function FontSelect({ label = "Font Family", value, change, choices = faces }) {
  return (
    <label className="property-field">
      <span>{label}</span>
      <select aria-label={label} value={value} onChange={(event) => change(event.target.value)}>
        {Object.entries(choices).map(([key, title]) => (
          <option key={key} value={key}>
            {title}
          </option>
        ))}
      </select>
    </label>
  );
}

function Sample({ values }) {
  const [expanded, showMore] = useState(false);
  return (
    <section className="property-preview" aria-label="Publication preview">
      <article
        style={{
          "--measure": values.width,
          backgroundColor: values.body,
          fontFamily: values.face,
          color: values.text,
        }}
      >
        <header>
          <strong>Fieldnotes</strong>
          <span>Vol. 04</span>
        </header>
        <img src={photo} alt="A forested cliff above the rocky Pacific coast" />
        <div className="feature-copy" style={{ backgroundColor: values.section }}>
          <span className="sample-tag" style={{ color: values.link }}>
            COASTAL JOURNAL
          </span>
          <h2
            style={{
              fontFamily: values.titleFace,
              fontWeight: values.titleWeight,
              color: values.titleColor,
              fontSize: "calc(" + values.size + "px * var(--page-scale))",
              lineHeight: values.line,
              letterSpacing: values.spacing,
              textAlign: values.align,
              textTransform: values.casing,
            }}
          >
            Pacific light
          </h2>
          <p>Salt on the lens. A small cove, a long walk back through the pines.</p>
          {expanded && (
            <p>
              The last sunlight caught the edge of the water before the trail disappeared into shade.
            </p>
          )}
          <button
            type="button"
            className="sample-action"
            aria-expanded={expanded}
            style={{ backgroundColor: values.button, color: values.buttonText }}
            onClick={() => showMore(!expanded)}
          >
            {expanded ? "Read less" : "Read the story"}
            <ArrowUpRight size={13} />
          </button>
        </div>
      </article>
    </section>
  );
}
export default function ThemePanel({ onChange }) {
  const [values, set] = useState(initial);
  const [tab, select] = useState("Theme");
  function update(fields) {
    const next = { ...values, ...fields };
    set(next);
    onChange?.(next);
  }
  const assign = (key) => (value) => update({ [key]: value });
  const color = (key, label) => (
    <ColorField key={key} label={label} color={values[key]} change={assign(key)} />
  );
  return (
    <section className="property-lab">
      <aside aria-label="Design properties">
        <header>
          <div className="property-tabs">
            {["Theme", "Heading"].map((mode) => (
              <button key={mode} aria-pressed={tab === mode} onClick={() => select(mode)}>
                {mode}
              </button>
            ))}
          </div>
          <button type="button" aria-label="Reset design" onClick={() => update(initial)}>
            <RotateCcw size={14} />
          </button>
        </header>
        <div className="property-scroll" key={tab}>
          {tab === "Theme" ? (
            <>
              <ThemeSelect name={values.name} change={(name) => update(palette(name))} />
              <Fold title="Body">
                <ColorField
                  label="Background Color"
                  color={values.body}
                  change={(body) => update({ body, section: body })}
                />
                <Numeric
                  label="Max Width"
                  min={260}
                  max={720}
                  step={1}
                  unit="px"
                  value={values.width}
                  change={assign("width")}
                />
              </Fold>
              <Fold title="Elements">
                <FontSelect value={values.face} change={assign("face")} />
                {color("text", "Font Color")}
                {color("link", "Link Color")}
                {color("button", "Button Color")}
                {color("buttonText", "Button Text Color")}
                {color("section", "Section Background")}
              </Fold>
            </>
          ) : (
            <>
              <div className="heading-font">
                <FontSelect label="Font" value={values.titleFace} change={assign("titleFace")} />
                <FontSelect
                  label="Weight"
                  value={values.titleWeight}
                  change={(value) => update({ titleWeight: Number(value) })}
                  choices={{ 400: "Normal", 600: "Semi-bold", 700: "Bold" }}
                />
              </div>
              <Numeric
                label="Font Size"
                min={0}
                max={100}
                step={1}
                value={values.size}
                change={assign("size")}
              />
              {color("titleColor", "Color")}
              <FontSelect
                label="Casing"
                value={values.casing}
                change={assign("casing")}
                choices={{ none: "Normal", uppercase: "Uppercase", lowercase: "Lowercase" }}
              />
              {color("link", "Link Color")}
              <Numeric
                label="Line Height"
                value={values.line}
                min={0}
                max={3}
                step={0.5}
                change={assign("line")}
              />
              <Numeric
                label="Letter Spacing"
                value={values.spacing}
                min={-2}
                max={2}
                step={0.05}
                change={assign("spacing")}
              />
              <div className="property-field">
                <span>Align</span>
                <div className="property-tabs align-options">
                  {["left", "center", "right"].map((side) => (
                    <button
                      type="button"
                      key={side}
                      aria-pressed={values.align === side}
                      onClick={() => update({ align: side })}
                    >
                      {side[0].toUpperCase() + side.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </aside>
      <Sample values={values} />
    </section>
  );
}
