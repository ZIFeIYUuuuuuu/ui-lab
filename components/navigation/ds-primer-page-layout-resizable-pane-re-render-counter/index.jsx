import { SplitPageLayout, Heading } from "@primer/react";
import React from "react";

const Example = () => {
    return <SplitPageLayout>
        <SplitPageLayout.Header>
          <div style={{ padding: "16px" }}>
            <Heading as="h2">Re-render Test — Issue #7801</Heading>
            <p style={{ marginTop: "8px", fontSize: "14px", color: "var(--fgColor-muted)" }}>
              Open React DevTools Profiler, enable &quot;Highlight updates when components render&quot;, then resize the
              browser window. Before the fix, all components re-render on every resize tick even when the computed max
              width hasn&apos;t changed. After the fix, renders only happen when crossing the 1280px breakpoint or when
              current width is clamped.
            </p>
          </div>
        </SplitPageLayout.Header>

        <SplitPageLayout.Pane position="start" resizable aria-label="Side pane">
          <div style={{ padding: "16px" }}>
            <p>This pane is resizable. Try resizing the browser window.</p>
          </div>
        </SplitPageLayout.Pane>

        <SplitPageLayout.Content>
          <div style={{ padding: "16px" }}>
            <p>Content area — should not re-render on resize unless max width changes.</p>
          </div>
        </SplitPageLayout.Content>

        <SplitPageLayout.Footer>
          <div style={{ padding: "16px" }}>
            <p>Footer area.</p>
          </div>
        </SplitPageLayout.Footer>
      </SplitPageLayout>;
  };
export default Example;
