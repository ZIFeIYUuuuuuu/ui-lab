"use client";
import {
  Button,
  Link,
  NavigationTree as AriaNavigationTree,
  NavigationTreeHeader as AriaNavigationTreeHeader,
  NavigationTreeItem as AriaNavigationTreeItem,
  NavigationTreeItemContent as AriaNavigationTreeItemContent,
  NavigationTreeSection as AriaNavigationTreeSection
} from "react-aria-components/NavigationTree";
import { ChevronRight } from "lucide-react";
import React from "react";
import "./NavigationTree.css";
const RenderLinkContext = React.createContext(void 0);
export function NavigationTree({
  renderLink,
  ...props
}) {
  return <RenderLinkContext.Provider value={renderLink}>
      <AriaNavigationTree {...props} />
    </RenderLinkContext.Provider>;
}
export function NavigationTreeItemContent(props) {
  return <AriaNavigationTreeItemContent>
      {({ hasChildItems }) => <>
          {props.children}
          <Button
    slot="chevron"
    isDisabled={!hasChildItems}
    style={{ visibility: hasChildItems ? void 0 : "hidden" }}
  >
            <ChevronRight aria-hidden />
          </Button>
        </>}
    </AriaNavigationTreeItemContent>;
}
export function NavigationTreeItem(props) {
  return <AriaNavigationTreeItem {...props} />;
}
export function NavigationTreeSection(props) {
  return <AriaNavigationTreeSection {...props} />;
}
export function NavigationTreeHeader(props) {
  return <AriaNavigationTreeHeader {...props} />;
}
export function NavigationTreeItemLink({ render: renderProp, ...props }) {
  const contextRender = React.useContext(RenderLinkContext);
  return <Link render={renderProp ?? contextRender} {...props} />;
}
