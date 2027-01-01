import React from "react";
import { IssueOpenedIcon, TableIcon, PeopleIcon, TypographyIcon, NumberIcon, CalendarIcon, XIcon } from "@primer/octicons-react";
import { ActionList } from "@primer/react";

const Example = () => {
  const [selectedIndex, setSelectedIndex] = React.useState(1);
  const listRef = React.useRef(null);
  const options = [
    { text: "Status", icon: <IssueOpenedIcon /> },
    { text: "Stage", icon: <TableIcon /> },
    { text: "Assignee", icon: <PeopleIcon /> },
    { text: "Team", icon: <TypographyIcon /> },
    { text: "Estimate", icon: <NumberIcon /> },
    { text: "Due Date", icon: <CalendarIcon /> }
  ];
  const clearGroup = () => {
    ;
    listRef.current?.querySelector('li[aria-selected="true"]')?.focus();
    setSelectedIndex(null);
  };
  return <>
      <h1>List with mixed selection</h1>

      <p>
        In this list, there is a ActionList.Group with single selection for picking one option, followed by a Item that
        is an action. This pattern appears inside a menu for selection view options in Memex
      </p>

      <ActionList ref={listRef}>
        <ActionList.Group selectionVariant="single" role="listbox">
          <ActionList.GroupHeading as="h2">Group by</ActionList.GroupHeading>
          {options.map((option, index) => <ActionList.Item
    key={index}
    selected={index === selectedIndex}
    onSelect={() => setSelectedIndex(index)}
    role="option"
  >
              <ActionList.LeadingVisual>{option.icon}</ActionList.LeadingVisual>
              {option.text}
            </ActionList.Item>)}
        </ActionList.Group>
        {typeof selectedIndex === "number" && <>
            <ActionList.Divider />
            <ActionList.Item onSelect={clearGroup}>
              <ActionList.LeadingVisual>
                <XIcon />
              </ActionList.LeadingVisual>
              Clear Group by
            </ActionList.Item>
          </>}
      </ActionList>
    </>;
};
export default Example;
