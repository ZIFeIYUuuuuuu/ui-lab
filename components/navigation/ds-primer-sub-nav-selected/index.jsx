import { SubNav } from "@primer/react";
import React from "react";

const Example = () => <SubNav aria-label="Main">
    <SubNav.Links>
      <SubNav.Link href="#home" selected>
        Home
      </SubNav.Link>
      <SubNav.Link href="#documentation">Documentation</SubNav.Link>
      <SubNav.Link href="#support">Support</SubNav.Link>
    </SubNav.Links>
  </SubNav>;
export default Example;
