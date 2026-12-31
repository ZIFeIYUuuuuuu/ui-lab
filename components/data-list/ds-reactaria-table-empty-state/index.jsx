import React from "react";
"use client";
import { Table, TableHeader, Column, TableBody } from "../../_shared/react-aria-starter/Table.jsx";
export default function Example(){return (<Table aria-label="Search results">
  <TableHeader>
    <Column isRowHeader>Name</Column>
    <Column>Type</Column>
    <Column>Date Modified</Column>
  </TableHeader>

  <TableBody renderEmptyState={() => "No results found."}>

    {[]}
  </TableBody>
</Table>);}
