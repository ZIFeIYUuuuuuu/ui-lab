import classes from "./Blankslate.features.stories.module.css";
import { Blankslate } from "@primer/react/experimental";
import React from "react";

const Example = () => <div className={classes.Narrow}>
    <Blankslate>
      <Blankslate.Heading>Get started with your project</Blankslate.Heading>
      <Blankslate.Description>Create a repository now, or come back to this later.</Blankslate.Description>
      <Blankslate.Actions>
        <Blankslate.PrimaryAction>Create repository</Blankslate.PrimaryAction>
        <Blankslate.DefaultAction>Skip for now</Blankslate.DefaultAction>
        <Blankslate.Link href="#">Learn more about repositories</Blankslate.Link>
      </Blankslate.Actions>
    </Blankslate>
  </div>;
export default Example;
