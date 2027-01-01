import { SegmentedControl } from "@primer/react";
import { EyeIcon, FileCodeIcon, PeopleIcon } from "@primer/octicons-react";
import React from "react";

const Example = () => <SegmentedControl aria-label="File view" fullWidth={{ narrow: false, regular: true, wide: false }}>
      <SegmentedControl.Button defaultSelected aria-label={"Preview"} leadingVisual={EyeIcon}>
        Preview
      </SegmentedControl.Button>
      <SegmentedControl.Button aria-label={"Raw"} leadingVisual={FileCodeIcon}>
        Raw
      </SegmentedControl.Button>
      <SegmentedControl.Button aria-label={"Blame"} leadingVisual={PeopleIcon}>
        Blame
      </SegmentedControl.Button>
    </SegmentedControl>;
export default Example;
