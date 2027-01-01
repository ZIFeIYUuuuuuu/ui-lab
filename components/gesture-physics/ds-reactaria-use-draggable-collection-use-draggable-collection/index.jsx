"use client";
import React from "react";
import { useListBox, useOption } from "react-aria/useListBox";
import { useListState } from "react-stately/useListState";
import { Item } from "react-stately/Item";
import { useFocusRing } from "react-aria/useFocusRing";
import { mergeProps } from "react-aria/mergeProps";
import { useDraggableCollectionState } from "react-stately/useDraggableCollectionState";
import { useDraggableCollection, useDraggableItem } from "react-aria/useDraggableCollection";
import { useDrop } from "react-aria/useDrop";
import { useButton } from "react-aria/useButton";
import "../../_shared/react-aria-starter/theme.css";
function ListBox(props) {
  let state = useListState(props);
  let ref = React.useRef(null);
  let { listBoxProps } = useListBox({ ...props, shouldSelectOnPressUp: true }, state, ref);
  let dragState = useDraggableCollectionState({
    ...props,
    collection: state.collection,
    selectionManager: state.selectionManager,
    getItems: (keys) => [...keys].map((key) => ({ "text/plain": state.collection.getItem(key)?.textValue ?? "" }))
  });
  useDraggableCollection(props, dragState, ref);
  return <ul
    {...listBoxProps}
    ref={ref}
    style={{ padding: 0, margin: 0, listStyle: "none", width: 180, border: "1px solid var(--gray-300)", borderRadius: 8, color: "var(--text-color)" }}
  >
      {[...state.collection].map((item) => <Option key={item.key} item={item} state={state} dragState={dragState} />)}
    </ul>;
}
function Option({ item, state, dragState }) {
  let ref = React.useRef(null);
  let { optionProps } = useOption({ key: item.key }, state, ref);
  let { isFocusVisible, focusProps } = useFocusRing();
  let { dragProps } = useDraggableItem({ key: item.key }, dragState);
  return <li
    {...mergeProps(optionProps, dragProps, focusProps)}
    ref={ref}
    style={{ padding: "8px 12px", cursor: "grab", outline: isFocusVisible ? "2px solid var(--focus-ring-color)" : "none", outlineOffset: -2 }}
  >
      {item.rendered}
    </li>;
}
function DropTarget() {
  let [dropped, setDropped] = React.useState("");
  let ref = React.useRef(null);
  let { dropProps, isDropTarget } = useDrop({
    ref,
    async onDrop(e) {
      let texts = await Promise.all(
        e.items.map((item) => item.kind === "text" ? item.getText("text/plain") : null)
      );
      setDropped(texts.filter(Boolean).join(", "));
    }
  });
  let { buttonProps } = useButton({ elementType: "div" }, ref);
  return <div
    {...mergeProps(dropProps, buttonProps)}
    ref={ref}
    style={{
      width: 180,
      height: 100,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      borderRadius: 8,
      color: "var(--text-color)",
      border: `2px dashed ${isDropTarget ? "var(--focus-ring-color)" : "var(--gray-300)"}`
    }}
  >
      {dropped || "Drop here"}
    </div>;
}
export default function Example(){return (<div style={{ display: "flex", gap: 16, alignItems: "start" }}>
  <ListBox aria-label="Categories" selectionMode="multiple">
    <Item>Animals</Item>
    <Item>People</Item>
    <Item>Plants</Item>
  </ListBox>
  <DropTarget />
</div>);}
