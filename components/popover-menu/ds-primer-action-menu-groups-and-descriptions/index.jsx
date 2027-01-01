import React from "react";
import { ActionMenu, ActionList } from "@primer/react";
import classes from "./ActionMenu.examples.stories.module.css";
import { MilestoneIcon } from "@primer/octicons-react";

const Example = () => {
  const milestones = [
    { name: "FY21 - Q2", due: "December 31, 2021", progress: 90 },
    { name: "FY22 - Q3", due: "March 31, 2022", progress: 10 },
    { name: "FY23 - Q1", due: "June 30, 2022", progress: 0 },
    { name: "FY23 - Q2", due: "December 30, 2022", progress: 0 }
  ];
  const [selectedMilestone, setSelectedMilestone] = React.useState(milestones[2]);
  return <ActionMenu open>
      <ActionMenu.Button variant="default">
        <span className={classes.Milestone}>Milestone:</span> {selectedMilestone?.name || "Make a selection"}
      </ActionMenu.Button>
      <ActionMenu.Overlay width="medium">
        <ActionList selectionVariant="single" showDividers>
          <ActionList.Group>
            <ActionList.GroupHeading>Open</ActionList.GroupHeading>
            {milestones.filter((milestone) => !milestone.name.includes("21")).map((milestone, index) => <ActionList.Item
    key={index}
    selected={milestone.name === selectedMilestone?.name}
    onSelect={() => setSelectedMilestone(milestone)}
  >
                  <ActionList.LeadingVisual>
                    <MilestoneIcon />
                  </ActionList.LeadingVisual>
                  {milestone.name}
                  <ActionList.Description variant="block">Due by {milestone.due}</ActionList.Description>
                </ActionList.Item>)}
          </ActionList.Group>
          <ActionList.Group>
            <ActionList.GroupHeading>Closed</ActionList.GroupHeading>
            {milestones.filter((milestone) => milestone.name.includes("21")).map((milestone, index) => <ActionList.Item
    key={index}
    selected={milestone.name === selectedMilestone?.name}
    onSelect={() => setSelectedMilestone(milestone)}
  >
                  <ActionList.LeadingVisual>
                    <MilestoneIcon />
                  </ActionList.LeadingVisual>
                  {milestone.name}
                  <ActionList.Description variant="block">Due by {milestone.due}</ActionList.Description>
                </ActionList.Item>)}
          </ActionList.Group>
        </ActionList>
      </ActionMenu.Overlay>
    </ActionMenu>;
};
export default Example;
