import { PageLayout, Banner, Link } from "@primer/react";
import React from "react";

const Example = () => {
  return <>
      <PageLayout>
        <PageLayout.Header divider="line">PageLayout Header</PageLayout.Header>
        <PageLayout.Pane position="start" divider="line">
          <h2>PageLayout Pane</h2>
          <Banner
    title="Info"
    description={<>
                GitHub users are{" "}
                <Link inline href="#">
                  now required
                </Link>{" "}
                to enable two-factor authentication as an additional security measure.
              </>}
    primaryAction={<Banner.PrimaryAction>Button</Banner.PrimaryAction>}
    secondaryAction={<Banner.SecondaryAction>Button</Banner.SecondaryAction>}
  />
        </PageLayout.Pane>
        <PageLayout.Content>
          <h1>PageLayout Content</h1>
        </PageLayout.Content>
      </PageLayout>
    </>;
};
export default Example;
