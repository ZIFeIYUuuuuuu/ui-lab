import React from "react";
"use client";
import { Select } from "@base-ui/react/select";
import styles from "./assets/index.module.css";
const languages = {
  javascript: "JavaScript",
  typescript: "TypeScript",
  python: "Python",
  java: "Java",
  csharp: "C#",
  php: "PHP",
  cpp: "C++",
  rust: "Rust",
  go: "Go",
  swift: "Swift"
};
const values = Object.keys(languages);
function renderValue(value) {
  if (value.length === 0) {
    return "Select languages";
  }
  const firstLanguage = languages[value[0]];
  const additionalLanguages = value.length > 1 ? ` (+${value.length - 1} more)` : "";
  return firstLanguage + additionalLanguages;
}
export default function MultiSelectExample() {
  return <div className={styles.Field}>
      <Select.Root multiple defaultValue={["javascript", "typescript"]}>
        <Select.Label className={styles.Label}>Languages</Select.Label>
        <Select.Trigger className={styles.Select}>
          <Select.Value className={styles.Value}>{renderValue}</Select.Value>
          <Select.Icon>
            <CaretUpDownIcon />
          </Select.Icon>
        </Select.Trigger>
        <Select.Portal>
          <Select.Positioner
    className={styles.Positioner}
    sideOffset={4}
    alignItemWithTrigger={false}
  >
            <Select.Popup className={styles.Popup}>
              {values.map((value) => <Select.Item key={value} value={value} className={styles.Item}>
                  <Select.ItemIndicator className={styles.ItemIndicator}>
                    <CheckIcon />
                  </Select.ItemIndicator>
                  <Select.ItemText className={styles.ItemText}>{languages[value]}</Select.ItemText>
                </Select.Item>)}
            </Select.Popup>
          </Select.Positioner>
        </Select.Portal>
      </Select.Root>
    </div>;
}
function CaretUpDownIcon(props) {
  return <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="currentColor"
    {...props}
    style={{ display: "block", ...props.style }}
  >
      <path d="M11 10H5l3 3.5zm0-4H5l3-3.5z" />
    </svg>;
}
function CheckIcon(props) {
  return <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    {...props}
    style={{ display: "block", ...props.style }}
  >
      <path d="m2.5 8.5 4 4 7-9" />
    </svg>;
}
