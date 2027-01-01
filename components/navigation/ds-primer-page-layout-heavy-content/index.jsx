import { PageLayout, Heading, Label, FormControl, Autocomplete } from "@primer/react";
import React, { useState } from "react";

const suggestions = [
  { id: "1", text: "JavaScript" },
  { id: "2", text: "TypeScript" },
  { id: "3", text: "React" },
  { id: "4", text: "Vue" },
  { id: "5", text: "Angular" },
  { id: "6", text: "Svelte" },
  { id: "7", text: "Node.js" },
  { id: "8", text: "Python" },
  { id: "9", text: "Ruby" },
  { id: "10", text: "Go" }
];
function SearchInput() {
  const [filterValue, setFilterValue] = useState("");
  const filteredItems = suggestions.filter((item) => item.text.toLowerCase().includes(filterValue.toLowerCase()));
  return <FormControl>
      <FormControl.Label>Search</FormControl.Label>
      <Autocomplete>
        <Autocomplete.Input
    value={filterValue}
    onChange={(e) => setFilterValue(e.target.value)}
    placeholder="Search items..."
  />
        <Autocomplete.Overlay>
          <Autocomplete.Menu
    items={filteredItems}
    selectedItemIds={[]}
    aria-labelledby="autocomplete-label"
    selectionVariant="single"
  />
        </Autocomplete.Overlay>
      </Autocomplete>
    </FormControl>;
}

const Example = () => {
    return <PageLayout padding="none" containerWidth="full">
        <PageLayout.Header>
          <Heading as="h1">Heavy Content - Multiple Sections (~5000 elements)</Heading>
        </PageLayout.Header>

        <PageLayout.Pane position="start" resizable>
          <div style={{ padding: "16px" }}>
            <div
      style={{
        padding: "12px",
        background: "var(--bgColor-canvas-subtle)",
        borderRadius: "6px",
        marginBottom: "16px",
        fontSize: "13px"
      }}
    >
              <strong>DOM Load:</strong> ~5,000 elements
              <br />
              <strong>Mix:</strong> Cards, tables, lists
              <br />
            </div>
            <p style={{ fontSize: "13px" }}>
              <strong>Sections:</strong>
            </p>
            <ul style={{ fontSize: "12px", paddingLeft: "20px" }}>
              <li>200 activity cards (~1000 elem)</li>
              <li>150-row table (~1200 elem)</li>
              <li>200 issue items (~1200 elem)</li>
              <li>+ Headers, buttons, etc</li>
            </ul>
          </div>
        </PageLayout.Pane>

        <PageLayout.Content>
          {
      /* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex */
    }
          <div tabIndex={0} style={{ padding: "16px", overflowY: "auto", height: "600px" }}>
            <SearchInput />
            {
      /* Section 1: Large card grid */
    }
            <section style={{ marginTop: "16px", marginBottom: "32px" }}>
              <h2 style={{ marginBottom: "16px" }}>Activity Feed (200 cards)</h2>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: "12px" }}>
                {Array.from({ length: 200 }).map((_, i) => <div
      key={i}
      style={{
        padding: "12px",
        border: "1px solid var(--borderColor-default)",
        borderRadius: "6px",
        background: "var(--bgColor-default)"
      }}
    >
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                      <span style={{ fontWeight: "600", fontSize: "14px" }}>Activity #{i + 1}</span>
                      <span style={{ fontSize: "11px", color: "var(--fgColor-muted)" }}>{i % 60}m ago</span>
                    </div>
                    <div style={{ fontSize: "12px", color: "var(--fgColor-muted)", marginBottom: "8px" }}>
                      User {["Alice", "Bob", "Charlie"][i % 3]} performed action on item {i}
                    </div>
                    <div style={{ display: "flex", gap: "4px" }}>
                      <Label variant="success" size="small">
                        {["create", "update", "delete"][i % 3]}
                      </Label>
                      <Label variant="accent" size="small">
                        priority-{i % 3 + 1}
                      </Label>
                    </div>
                  </div>)}
              </div>
            </section>

            {
      /* Section 2: Large table */
    }
            <section style={{ marginBottom: "32px" }}>
              <h2 style={{ marginBottom: "16px" }}>Data Table (150 rows × 8 columns)</h2>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead style={{ position: "sticky", top: 0, background: "var(--bgColor-default)" }}>
                  <tr style={{ background: "var(--bgColor-canvas-subtle)" }}>
                    {["ID", "Name", "Type", "Status", "Date", "Value", "Priority", "Owner"].map((header, i) => <th
      key={i}
      style={{
        padding: "8px 12px",
        textAlign: "left",
        borderBottom: "2px solid var(--borderColor-default)",
        fontWeight: "600"
      }}
    >
                        {header}
                      </th>)}
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: 150 }).map((_, i) => <tr key={i} style={{ borderBottom: "1px solid var(--borderColor-default)" }}>
                      <td style={{ padding: "8px 12px", fontSize: "12px" }}>#{5e3 + i}</td>
                      <td style={{ padding: "8px 12px", fontSize: "13px" }}>Item {i + 1}</td>
                      <td style={{ padding: "8px 12px", fontSize: "12px" }}>
                        {["Type A", "Type B", "Type C", "Type D"][i % 4]}
                      </td>
                      <td style={{ padding: "8px 12px" }}>
                        <Label variant={i % 2 === 0 ? "success" : "attention"} size="small">
                          {i % 2 === 0 ? "Done" : "In Progress"}
                        </Label>
                      </td>
                      <td style={{ padding: "8px 12px", fontSize: "12px", color: "var(--fgColor-muted)" }}>
                        Dec {i % 30 + 1}
                      </td>
                      <td style={{ padding: "8px 12px", fontWeight: "500" }}>${(i * 50 + 100).toFixed(2)}</td>
                      <td style={{ padding: "8px 12px", fontSize: "12px" }}>{["Low", "Medium", "High"][i % 3]}</td>
                      <td style={{ padding: "8px 12px", fontSize: "12px" }}>user{i % 20}</td>
                    </tr>)}
                </tbody>
              </table>
            </section>

            {
      /* Section 3: List with nested content */
    }
            <section>
              <h2 style={{ marginBottom: "16px" }}>Issue Tracker (200 items)</h2>
              {Array.from({ length: 200 }).map((_, i) => <div
      key={i}
      style={{
        padding: "12px",
        marginBottom: "8px",
        background: i % 2 === 0 ? "var(--bgColor-default)" : "var(--bgColor-canvas-subtle)",
        borderRadius: "6px",
        border: "1px solid var(--borderColor-default)"
      }}
    >
                  <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "6px"
      }}
    >
                    <div>
                      <span style={{ fontWeight: "600", marginRight: "8px" }}>Issue #{i + 1}</span>
                      <Label variant={["success", "attention", "severe"][i % 3]} size="small">
                        {["bug", "feature", "enhancement"][i % 3]}
                      </Label>
                    </div>
                    <span style={{ fontSize: "11px", color: "var(--fgColor-muted)" }}>{i % 10}d ago</span>
                  </div>
                  <div style={{ fontSize: "13px", marginBottom: "6px" }}>
                    Description for issue {i + 1}: This is some text that describes the issue in detail.
                  </div>
                  <div style={{ fontSize: "11px", color: "var(--fgColor-muted)" }}>
                    <span style={{ marginRight: "12px" }}>👤 {["alice", "bob", "charlie"][i % 3]}</span>
                    <span style={{ marginRight: "12px" }}>💬 {i % 15} comments</span>
                    <span>⭐ {i % 20} reactions</span>
                  </div>
                </div>)}
            </section>
          </div>
        </PageLayout.Content>
      </PageLayout>;
  };
export default Example;
