import React from "react";
import { Link, Banner } from "@primer/react";

const Example = () => {
  const ref = React.useRef(null);
  const [banner, setBanner] = React.useState({
    title: "Info",
    description: <>
        GitHub users are{" "}
        <Link inline href="#">
          now required
        </Link>{" "}
        to enable two-factor authentication as an additional security measure.
      </>
  });
  return <>
      <main>
        {banner ? <Banner
    title={banner.title}
    description={banner.description}
    onDismiss={() => {
      setBanner(null);
      ref.current?.focus();
    }}
  /> : null}
        <h2 ref={ref} tabIndex={-1}>
          Example page title
        </h2>
        <p>Example page content</p>
      </main>
    </>;
};
export default Example;
