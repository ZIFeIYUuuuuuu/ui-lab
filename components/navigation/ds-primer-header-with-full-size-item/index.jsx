import { Header } from "@primer/react";
import classes from "./Header.features.stories.module.css";
import React from "react";

const Example = () => <Header>
    <Header.Item>Item 1</Header.Item>
    <Header.Item full>Item 2</Header.Item>
    <Header.Item className={classes.LastItem}>Item 3</Header.Item>
  </Header>;
export default Example;
