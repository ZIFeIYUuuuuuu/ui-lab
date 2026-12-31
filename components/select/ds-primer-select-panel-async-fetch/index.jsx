import React, { useState, useRef, useEffect } from "react";
import { useSafeTimeout, SelectPanel, Button } from "@primer/react";
import { TriangleDownIcon } from "@primer/octicons-react";
import classes from "./SelectPanel.features.stories.module.css";

const NoResultsMessage = (filter) => {
  return {
    variant: "empty",
    title: `No language found for \`${filter}\``,
    body: "Adjust your search term to find other languages"
  };
};
function getColorCircle(color) {
  return function() {
    return <div
      className={classes.ColorCircle}
      style={{
        backgroundColor: color,
        borderColor: color
      }}
    />;
  };
}
const items = [
  { leadingVisual: getColorCircle("#a2eeef"), text: "enhancement", id: 1 },
  { leadingVisual: getColorCircle("#d73a4a"), text: "bug", id: 2 },
  { leadingVisual: getColorCircle("#0cf478"), text: "good first issue", id: 3 },
  { leadingVisual: getColorCircle("#ffd78e"), text: "design", id: 4 },
  { leadingVisual: getColorCircle("#ff0000"), text: "blocker", id: 5 },
  { leadingVisual: getColorCircle("#a4f287"), text: "backend", id: 6 },
  { leadingVisual: getColorCircle("#8dc6fc"), text: "frontend", id: 7 }
];

const Story = ({ initialLoadingType, height }) => {
    const [selected, setSelected] = React.useState([]);
    const [filteredItems, setFilteredItems] = React.useState([]);
    const [open, setOpen] = useState(false);
    const filterTimerId = useRef(null);
    const { safeSetTimeout, safeClearTimeout } = useSafeTimeout();
    const [loading, setLoading] = useState(true);
    const [query, setQuery] = useState("");
    const fetchItems = (query2) => {
      if (filterTimerId.current) {
        safeClearTimeout(filterTimerId.current);
        setQuery(query2);
      }
      setLoading(true);
      filterTimerId.current = safeSetTimeout(() => {
        setFilteredItems(items.filter((item) => item.text.toLowerCase().startsWith(query2.toLowerCase())));
        setLoading(false);
      }, 2e3);
    };
    useEffect(() => {
      filterTimerId.current = safeSetTimeout(() => {
        setFilteredItems(items.filter((item) => item.text.toLowerCase().startsWith(query.toLowerCase())));
        setLoading(false);
      }, 2e3);
    }, []);
    const onOpenChange = (value) => {
      setOpen(value);
      fetchItems("");
    };
    return <SelectPanel
      title="Select labels"
      subtitle="Use labels to organize issues and pull requests"
      renderAnchor={({ children, ...anchorProps }) => <Button trailingAction={TriangleDownIcon} {...anchorProps} aria-haspopup="dialog">
            {children ?? "Select Labels"}
          </Button>}
      placeholderText="Filter labels"
      open={open}
      onOpenChange={onOpenChange}
      items={filteredItems}
      selected={selected}
      onSelectedChange={setSelected}
      onFilterChange={fetchItems}
      showItemDividers={true}
      height={height}
      initialLoadingType={initialLoadingType}
      width="medium"
      loading={loading}
      message={filteredItems.length === 0 ? NoResultsMessage(query) : void 0}
    />;
  };
export default function Example(){return <Story {...{
    initialLoadingType: "spinner",
    height: "medium",
    open: false,
    onFilterChange: () => {
    },
    items: [],
    selected: [],
    onSelectedChange: () => {
    },
    onOpenChange: () => {
    },
    renderAnchor: () => <span />,
    variant: "anchored"
  }}/>;}
