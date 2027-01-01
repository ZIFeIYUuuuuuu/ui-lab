import { Banner, Link } from "@primer/react";
import React from "react";

const Example = () => {
  return <Banner
    title="Warning"
    hideTitle
    description={<>
          GitHub users are{" "}
          <Link inline href="#">
            now required
          </Link>{" "}
          to enable two-factor authentication as an additional security measure.
        </>}
    variant="warning"
    primaryAction={<Banner.PrimaryAction>Button</Banner.PrimaryAction>}
    secondaryAction={<Banner.SecondaryAction>Button</Banner.SecondaryAction>}
  />;
};
export default Example;
