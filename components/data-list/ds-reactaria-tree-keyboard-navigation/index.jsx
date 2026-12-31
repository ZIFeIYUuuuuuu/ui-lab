import React from "react";
"use client";
import { Tree, TreeItem, TreeItemContent } from "../../_shared/react-aria-starter/Tree.jsx";
import { TextField } from "../../_shared/react-aria-starter/TextField.jsx";
export default function Example(){return (<Tree
  keyboardNavigationBehavior="tab"
  selectionMode="multiple"
  defaultExpandedKeys={["documents", "photos"]}
  aria-label="Shared files"
>
  <TreeItem id="documents" textValue="Documents">
    <TreeItemContent>
      <TextField aria-label="title" defaultValue="Documents" placeholder="Enter name" />
    </TreeItemContent>
    <TreeItem id="weekly" textValue="Weekly Report.pdf">
      <TreeItemContent>
        <TextField aria-label="title" defaultValue="Weekly Report.pdf" placeholder="Enter name" />
      </TreeItemContent>
    </TreeItem>
    <TreeItem id="budget" textValue="Budget.xlsx">
      <TreeItemContent>
        <TextField aria-label="title" defaultValue="Budget.xlsx" placeholder="Enter name" />
      </TreeItemContent>
    </TreeItem>
  </TreeItem>
  <TreeItem id="photos">
    <TreeItemContent>
      <TextField aria-label="title" defaultValue="Photos" placeholder="Enter name" />
    </TreeItemContent>
    <TreeItem id="sunset" textValue="Sunset.jpg">
      <TreeItemContent>
        <TextField aria-label="title" defaultValue="Sunset.jpg" placeholder="Enter name" />
      </TreeItemContent>
    </TreeItem>
  </TreeItem>
</Tree>);}
