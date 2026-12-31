import { PageLayout, Heading, FormControl, Autocomplete } from "@primer/react";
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
          <Heading as="h1">Light Content Baseline</Heading>
        </PageLayout.Header>

        <PageLayout.Content>
          <div style={{ padding: "16px" }}>
            <SearchInput />
            <p style={{ marginTop: "16px" }}>Minimal DOM elements to establish baseline.</p>
            <p>Should be effortless 60 FPS.</p>
          </div>
        </PageLayout.Content>

        <PageLayout.Pane position="start" resizable>
          <div style={{ padding: "16px" }}>
            <p>Drag to test - should be instant.</p>
          </div>
        </PageLayout.Pane>
      </PageLayout>;
  };
export default Example;
