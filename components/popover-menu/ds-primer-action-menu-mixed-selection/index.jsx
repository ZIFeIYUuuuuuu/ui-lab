import React from "react";
import { IssueOpenedIcon, TableIcon, PeopleIcon, TypographyIcon, NumberIcon, CalendarIcon, XIcon } from "@primer/octicons-react";
import { ActionMenu, ActionList } from "@primer/react";

const Example = () => {
  const [selectedIndex, setSelectedIndex] = React.useState(1);
  const options = [
    { text: "Status", icon: IssueOpenedIcon },
    { text: "Stage", icon: TableIcon },
    { text: "Assignee", icon: PeopleIcon },
    { text: "Team", icon: TypographyIcon },
    { text: "Estimate", icon: NumberIcon },
    { text: "Due Date", icon: CalendarIcon }
  ];
  const selectedOption = selectedIndex !== null && options[selectedIndex];
  return <ActionMenu>
      <ActionMenu.Button leadingVisual={selectedOption ? selectedOption.icon : void 0}>
        {selectedOption ? `Group by ${selectedOption.text}` : "Group items by"}
      </ActionMenu.Button>
      <ActionMenu.Overlay width="medium">
        <ActionList>
          <ActionList.Group selectionVariant="single">
            <ActionList.GroupHeading>Group by</ActionList.GroupHeading>
            {options.map((option, index) => <ActionList.Item key={index} selected={index === selectedIndex} onSelect={() => setSelectedIndex(index)}>
                <ActionList.LeadingVisual>
                  <option.icon />
                </ActionList.LeadingVisual>
                {option.text}
              </ActionList.Item>)}
          </ActionList.Group>
          {typeof selectedIndex === "number" && <ActionList.Group>
              <ActionList.Divider />
              <ActionList.Item onSelect={() => setSelectedIndex(null)}>
                <ActionList.LeadingVisual>
                  <XIcon />
                </ActionList.LeadingVisual>
                Clear Group by
              </ActionList.Item>
            </ActionList.Group>}
        </ActionList>
      </ActionMenu.Overlay>
    </ActionMenu>;
};
export default Example;
