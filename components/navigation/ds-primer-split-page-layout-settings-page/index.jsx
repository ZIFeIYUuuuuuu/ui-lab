import { SplitPageLayout, NavList, Heading, Button } from "@primer/react";
import classes from "./SplitPageLayout.features.stories.module.css";
import React from "react";

const Example = () => <SplitPageLayout>
    <SplitPageLayout.Pane position="start" aria-label="Navigation Pane">
      <NavList aria-label="Main navigation">
        <NavList.Item href="#">Profile</NavList.Item>
        <NavList.Item href="#" aria-current="page">
          Account
        </NavList.Item>
        <NavList.Item href="#">Emails</NavList.Item>
        <NavList.Item href="#">Notifications</NavList.Item>
      </NavList>
    </SplitPageLayout.Pane>
    <SplitPageLayout.Content>
      <Heading as="h2" className={classes.SectionHeading}>
        Danger zone
      </Heading>
      <div className={classes.DeleteAccountContainer}>
        <div className={classes.DeleteAccountTextContainer}>
          <p className={classes.DeleteAccountTitle}>Delete account</p>
          <p className={classes.DeleteAccountDescription}>
            Are you sure you don&apos;t want to just downgrade your account to a free account? We won&apos;t charge your
            credit card anymore.
          </p>
        </div>
        <Button variant="danger">Delete account</Button>
      </div>
    </SplitPageLayout.Content>
  </SplitPageLayout>;
export default Example;
