import { SegmentedControl } from "@primer/react";
import { EyeIcon, FileCodeIcon, PeopleIcon } from "@primer/octicons-react";
import React from "react";

const Example = () => <div>
      <p style={{ marginBottom: "16px" }}>Variant: dropdown (narrow) → buttons (regular + wide)</p>
      <SegmentedControl aria-label="File view" variant={{ narrow: "dropdown", regular: "default", wide: "default" }}>
        <SegmentedControl.Button defaultSelected leadingVisual={EyeIcon}>
          Preview
        </SegmentedControl.Button>
        <SegmentedControl.Button leadingVisual={FileCodeIcon}>Raw</SegmentedControl.Button>
        <SegmentedControl.Button leadingVisual={PeopleIcon}>Blame</SegmentedControl.Button>
      </SegmentedControl>
    </div>;
export default Example;
