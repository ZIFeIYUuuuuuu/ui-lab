import { Header } from "@primer/react";
import React from "react";

const Example = () => <Header>
    <Header.Item>
      <Header.Link href="#">About</Header.Link>
    </Header.Item>
    <Header.Item>
      <Header.Link href="#">Releases</Header.Link>
    </Header.Item>
    <Header.Item>
      <Header.Link href="#">Team</Header.Link>
    </Header.Item>
  </Header>;
export default Example;
