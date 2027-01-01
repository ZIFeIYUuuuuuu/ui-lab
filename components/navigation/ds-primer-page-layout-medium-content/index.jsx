import { PageLayout, Heading, Label, Button, FormControl, Autocomplete } from "@primer/react";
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
          <Heading as="h1">Medium Content - Large Table</Heading>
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
              <strong>DOM Load:</strong> ~3,000 elements
              <br />
              <strong>Table:</strong> 300 rows × 10 cols
              <br />
            </div>
          </div>
        </PageLayout.Pane>
        <PageLayout.Content>
          <div style={{ padding: "16px" }}>
            <SearchInput />
            {
      /* Large table with complex cells */
    }
            <h2 style={{ marginTop: "16px", marginBottom: "16px" }}>Data Table (300 rows × 10 columns)</h2>
            <div
      tabIndex={0}
      style={{
        overflowY: "auto",
        height: "600px",
        border: "1px solid var(--borderColor-default)"
      }}
    >
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead style={{ position: "sticky", top: 0, background: "var(--bgColor-default)", zIndex: 1 }}>
                  <tr style={{ background: "var(--bgColor-canvas-subtle)" }}>
                    {["ID", "Name", "Email", "Role", "Status", "Date", "Count", "Value", "Tags", "Actions"].map(
      (header, i) => <th
        key={i}
        style={{
          padding: "8px 12px",
          textAlign: "left",
          borderBottom: "2px solid var(--borderColor-default)",
          fontWeight: "600",
          whiteSpace: "nowrap"
        }}
      >
                          {header}
                        </th>
    )}
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: 300 }).map((_, rowIndex) => <tr key={rowIndex} style={{ borderBottom: "1px solid var(--borderColor-default)" }}>
                      <td style={{ padding: "8px 12px", fontSize: "13px" }}>#{1e4 + rowIndex}</td>
                      <td style={{ padding: "8px 12px", fontWeight: "500" }}>
                        {["Alice", "Bob", "Charlie", "Diana", "Eve"][rowIndex % 5]}{" "}
                        {["Smith", "Jones", "Davis"][rowIndex % 3]}
                      </td>
                      <td style={{ padding: "8px 12px", fontSize: "12px", color: "var(--fgColor-muted)" }}>
                        user{rowIndex}@example.com
                      </td>
                      <td style={{ padding: "8px 12px", fontSize: "13px" }}>
                        {["Admin", "Editor", "Viewer", "Manager"][rowIndex % 4]}
                      </td>
                      <td style={{ padding: "8px 12px" }}>
                        <Label
      variant={rowIndex % 3 === 0 ? "success" : rowIndex % 2 === 0 ? "attention" : "danger"}
      size="small"
    >
                          {rowIndex % 3 === 0 ? "Active" : rowIndex % 2 === 0 ? "Pending" : "Inactive"}
                        </Label>
                      </td>
                      <td style={{ padding: "8px 12px", fontSize: "12px", color: "var(--fgColor-muted)" }}>
                        2024-{String(rowIndex % 12 + 1).padStart(2, "0")}-
                        {String(rowIndex % 28 + 1).padStart(2, "0")}
                      </td>
                      <td style={{ padding: "8px 12px", fontSize: "13px", textAlign: "right" }}>
                        {rowIndex * 17 % 1e3}
                      </td>
                      <td style={{ padding: "8px 12px", fontWeight: "500", textAlign: "right" }}>
                        ${(rowIndex * 123.45 % 1e4).toFixed(2)}
                      </td>
                      <td style={{ padding: "8px 12px", fontSize: "11px" }}>
                        <Label variant="success" size="small" style={{ marginRight: "4px" }}>
                          tag{rowIndex % 10}
                        </Label>
                        <Label variant="attention" size="small">
                          type{rowIndex % 5}
                        </Label>
                      </td>
                      <td style={{ padding: "8px 12px" }}>
                        <Button size="small" style={{ marginRight: "4px" }}>
                          Edit
                        </Button>
                        <Button size="small">Delete</Button>
                      </td>
                    </tr>)}
                </tbody>
              </table>
            </div>
          </div>
        </PageLayout.Content>
      </PageLayout>;
  };
export default Example;
