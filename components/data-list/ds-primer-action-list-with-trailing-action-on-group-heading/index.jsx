import { FeatureFlags } from "@primer/react/experimental";
import { ActionList } from "@primer/react";
import { PlusIcon, FileDirectoryIcon, ProjectIcon } from "@primer/octicons-react";
import React from "react";

const Example = () => <FeatureFlags flags={{ primer_react_action_list_group_heading_trailing_action: true }}>
      <ActionList>
        <ActionList.Group>
          <ActionList.GroupHeading as="h3">
            Custom fields
            <ActionList.GroupHeading.TrailingAction label="New field" icon={PlusIcon} />
          </ActionList.GroupHeading>
          <ActionList.Item>
            <ActionList.LeadingVisual>
              <FileDirectoryIcon />
            </ActionList.LeadingVisual>
            Field 1
          </ActionList.Item>
          <ActionList.Item>
            <ActionList.LeadingVisual>
              <FileDirectoryIcon />
            </ActionList.LeadingVisual>
            Field 2
          </ActionList.Item>
        </ActionList.Group>
        <ActionList.Group>
          <ActionList.GroupHeading as="h3" variant="filled">
            Repositories
            <ActionList.GroupHeading.TrailingAction as="a" href="#" label="Manage repositories" icon={ProjectIcon} />
          </ActionList.GroupHeading>
          <ActionList.Item>primer/react</ActionList.Item>
          <ActionList.Item>primer/primitives</ActionList.Item>
        </ActionList.Group>
      </ActionList>
    </FeatureFlags>;
export default Example;
