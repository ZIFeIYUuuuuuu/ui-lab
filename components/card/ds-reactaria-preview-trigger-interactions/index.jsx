import React from "react";
"use client";
import { PreviewTrigger } from "react-aria-components/PreviewTrigger";
import { Popover } from "../../_shared/react-aria-starter/Popover.jsx";
import { Link } from "../../_shared/react-aria-starter/Link.jsx";
import { Button } from "../../_shared/react-aria-starter/Button.jsx";
function IssuePreview({ number, title, status, author, href, ...props }) {
  return <PreviewTrigger {...props}>

      <Link href={href}>#{number}</Link>
      <Popover aria-label={title} style={{ width: 280 }}>
        <div style={{ fontWeight: 600, fontSize: "var(--font-size)" }}>{title}</div>
        <div style={{ fontSize: "var(--font-size-sm)", marginTop: 4 }}>#{number} · {status}</div>
        <div style={{ fontSize: "var(--font-size-sm)", marginTop: 4 }}>Opened by {author}</div>
        <Button style={{ marginTop: 12 }} variant="secondary">View issue</Button>
      </Popover>
    </PreviewTrigger>;
}
function Example(props) {
  return <p style={{ maxWidth: 480 }}>
      {"Merged fixes for "}

      <IssuePreview
    {...props}
    number={1234}
    title="Add PreviewTrigger component"
    status="Open"
    author="mayachen"
    href="#"
  />

      {" and "}
      <IssuePreview
    {...props}
    number={5678}
    title="Improve Popover safe area behavior"
    status="Closed"
    author="cwebb"
    href="#"
  />
      .
    </p>;
}

export default Example;
