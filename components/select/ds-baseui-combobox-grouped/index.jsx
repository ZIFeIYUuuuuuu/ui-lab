"use client";
import * as React from "react";
import { Combobox } from "@base-ui/react/combobox";
import styles from "./assets/index.module.css";
export default function ExampleGroupedCombobox() {
  const id = React.useId();
  return <Combobox.Root items={groupedProduce}>
      <div className={styles.Label}>
        <label htmlFor={id}>Select produce</label>
        <Combobox.InputGroup className={styles.InputGroup}>
          <Combobox.Input placeholder="e.g. Mango" className={styles.Input} id={id} />
          <div className={styles.ActionButtons}>
            <Combobox.Clear className={styles.Clear} aria-label="Clear selection">
              <XIcon />
            </Combobox.Clear>
            <Combobox.Trigger className={styles.Trigger} aria-label="Open popup">
              <CaretDownIcon />
            </Combobox.Trigger>
          </div>
        </Combobox.InputGroup>
      </div>

      <Combobox.Portal>
        <Combobox.Positioner className={styles.Positioner} sideOffset={4}>
          <Combobox.Popup className={styles.Popup}>
            <Combobox.Empty>
              <div className={styles.Empty}>No produce found.</div>
            </Combobox.Empty>
            <Combobox.List className={styles.List}>
              {(group) => <Combobox.Group key={group.value} items={group.items} className={styles.Group}>
                  <Combobox.GroupLabel className={styles.GroupLabel}>
                    {group.value}
                  </Combobox.GroupLabel>
                  <Combobox.Collection>
                    {(item) => <Combobox.Item key={item.id} className={styles.Item} value={item}>
                        <Combobox.ItemIndicator className={styles.ItemIndicator}>
                          <CheckIcon />
                        </Combobox.ItemIndicator>
                        <span className={styles.ItemText}>{item.label}</span>
                      </Combobox.Item>}
                  </Combobox.Collection>
                </Combobox.Group>}
            </Combobox.List>
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>;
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
function XIcon(props) {
  return <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeLinecap="square"
    strokeLinejoin="round"
    {...props}
    style={{ display: "block", ...props.style }}
  >
      <path d="m4.5 4.5 7 7m-7 0 7-7" />
    </svg>;
}
function CaretDownIcon(props) {
  return <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="currentColor"
    {...props}
    style={{ display: "block", ...props.style }}
  >
      <path d="M12 6H4l4 4.5z" />
    </svg>;
}
const produceData = [
  { id: "fruit-apple", label: "Apple", group: "Fruits" },
  { id: "fruit-banana", label: "Banana", group: "Fruits" },
  { id: "fruit-mango", label: "Mango", group: "Fruits" },
  { id: "fruit-kiwi", label: "Kiwi", group: "Fruits" },
  { id: "fruit-grape", label: "Grape", group: "Fruits" },
  { id: "fruit-orange", label: "Orange", group: "Fruits" },
  { id: "fruit-strawberry", label: "Strawberry", group: "Fruits" },
  { id: "fruit-watermelon", label: "Watermelon", group: "Fruits" },
  { id: "veg-broccoli", label: "Broccoli", group: "Vegetables" },
  { id: "veg-carrot", label: "Carrot", group: "Vegetables" },
  { id: "veg-cauliflower", label: "Cauliflower", group: "Vegetables" },
  { id: "veg-cucumber", label: "Cucumber", group: "Vegetables" },
  { id: "veg-kale", label: "Kale", group: "Vegetables" },
  { id: "veg-pepper", label: "Bell pepper", group: "Vegetables" },
  { id: "veg-spinach", label: "Spinach", group: "Vegetables" },
  { id: "veg-zucchini", label: "Zucchini", group: "Vegetables" }
];
function groupProduce(items) {
  const groups = {};
  items.forEach((item) => {
    (groups[item.group] ??= []).push(item);
  });
  const order = ["Fruits", "Vegetables"];
  return order.map((value) => ({ value, items: groups[value] ?? [] }));
}
const groupedProduce = groupProduce(produceData);
