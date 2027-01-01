import classes from "./ActionList.features.stories.module.css";
import { ActionList } from "@primer/react";
import { ArrowRightIcon, ArrowLeftIcon } from "@primer/octicons-react";
import React from "react";

const Example = () => <div className={classes.BoxWithMaxWidth}>
    <ActionList showDividers>
      <ActionList.Item>
        <ActionList.LeadingVisual>
          <ArrowRightIcon />
        </ActionList.LeadingVisual>
        Block Description. Long text should wrap
        <ActionList.Description variant="block">
          This description is long, but it is block so it wraps
        </ActionList.Description>
        <ActionList.TrailingVisual>
          <ArrowLeftIcon />
        </ActionList.TrailingVisual>
      </ActionList.Item>
      <ActionList.Item>
        <ActionList.LeadingVisual>
          <ArrowRightIcon />
        </ActionList.LeadingVisual>
        Inline Description
        <ActionList.Description truncate>
          This description gets truncated because it is inline with truncation
        </ActionList.Description>
        <ActionList.TrailingVisual>
          <ArrowLeftIcon />
        </ActionList.TrailingVisual>
      </ActionList.Item>
      <ActionList.Item>
        <ActionList.LeadingVisual>
          <ArrowRightIcon />
        </ActionList.LeadingVisual>
        Description with truncation and complex children
        <ActionList.Description truncate>
          With <strong>bold</strong> and <em>italic</em> text, and it should truncate if it is too long
        </ActionList.Description>
        <ActionList.TrailingVisual>
          <ArrowLeftIcon />
        </ActionList.TrailingVisual>
      </ActionList.Item>
      <ActionList.Item>
        <ActionList.LeadingVisual>
          <ArrowRightIcon />
        </ActionList.LeadingVisual>
        Inline Description
        <ActionList.Description>This description wraps because it is inline without truncation</ActionList.Description>
        <ActionList.TrailingVisual>
          <ArrowLeftIcon />
        </ActionList.TrailingVisual>
      </ActionList.Item>
      <ActionList.Item>
        <ActionList.LeadingVisual>
          <ArrowRightIcon />
        </ActionList.LeadingVisual>
        Really long text without a description should wrap so it wraps
        <ActionList.TrailingVisual>
          <ArrowLeftIcon />
        </ActionList.TrailingVisual>
      </ActionList.Item>
      <ActionList.Item>
        <ActionList.LeadingVisual>
          <ArrowRightIcon />
        </ActionList.LeadingVisual>
        SomethingSomething/SomethingElse.Some.Thing.Lalala.la
        <ActionList.TrailingVisual>
          <ArrowLeftIcon />
        </ActionList.TrailingVisual>
      </ActionList.Item>
    </ActionList>
  </div>;
export default Example;
