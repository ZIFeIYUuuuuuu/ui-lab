import React from "react";
"use client";
import { ListboxPreview as Listbox } from "@base-ui/react/listbox";
import styles from "./assets/index.module.css";
const teams = [
  {
    name: "Engineering",
    members: [
      { id: "user-1", fullName: "Alex Morgan" },
      { id: "user-2", fullName: "Sam Taylor" },
      { id: "user-3", fullName: "Jamie Wilson" }
    ]
  },
  {
    name: "Design",
    members: [
      { id: "user-4", fullName: "Robin Chen" },
      { id: "user-5", fullName: "Casey Brown" },
      { id: "user-6", fullName: "Charlie Davis" }
    ]
  }
];
export default function ExampleListboxGrouped() {
  return <Listbox.Root defaultValue="user-2">
      <div className={styles.Panel}>
        <div className={styles.Header}>
          <Listbox.Label className={styles.Label}>Assign to</Listbox.Label>
        </div>
        <Listbox.List className={styles.List}>
          {teams.map((team) => <Listbox.Group key={team.name} className={styles.Group}>
              <Listbox.GroupLabel className={styles.GroupLabel}>{team.name}</Listbox.GroupLabel>
              {team.members.map((member) => <Listbox.Item key={member.id} value={member.id} className={styles.Item}>
                  <Listbox.ItemIndicator className={styles.ItemIndicator}>
                    <CheckIcon />
                  </Listbox.ItemIndicator>
                  <span className={styles.ItemText}>{member.fullName}</span>
                </Listbox.Item>)}
            </Listbox.Group>)}
        </Listbox.List>
      </div>
    </Listbox.Root>;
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
