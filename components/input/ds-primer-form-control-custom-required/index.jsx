import classes from "./FormControl.features.stories.module.css";
import { FormControl, TextInput, Text } from "@primer/react";
import React from "react";

const Example = () => <div className={classes.FlexColumnGapContainer}>
    <FormControl required={true}>
      <FormControl.Label requiredText="(required)">Form Input Label</FormControl.Label>
      <FormControl.Caption>This is a form field with a custom required indicator</FormControl.Caption>
      <TextInput />
    </FormControl>

    <Text className={classes.RequiredFieldsNote}>Required fields are marked with an asterisk (*)</Text>
    <FormControl required={true}>
      <FormControl.Label requiredIndicator={false}>Form Input Label</FormControl.Label>
      <FormControl.Caption>
        This is a form field with a required indicator that is hidden in the accessibility tree
      </FormControl.Caption>
      <TextInput />
    </FormControl>

    <FormControl required={false}>
      <FormControl.Label requiredText="(optional)">Form Input Label</FormControl.Label>
      <FormControl.Caption>This is a form field that is marked as optional, it is not required</FormControl.Caption>
      <TextInput />
    </FormControl>
  </div>;
export default Example;
