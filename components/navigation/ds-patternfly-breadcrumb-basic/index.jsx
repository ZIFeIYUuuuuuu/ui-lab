import React from "react";
import { Breadcrumb } from "@patternfly/react-core/dist/esm/components/Breadcrumb/Breadcrumb.js";
import { BreadcrumbItem } from "@patternfly/react-core/dist/esm/components/Breadcrumb/BreadcrumbItem.js";
export const BreadcrumbBasic = () => <Breadcrumb ouiaId="BasicBreadcrumb">
    <BreadcrumbItem to="#">Section home</BreadcrumbItem>
    <BreadcrumbItem to="#">Section title</BreadcrumbItem>
    <BreadcrumbItem to="#">Section title</BreadcrumbItem>
    <BreadcrumbItem to="#" isActive>
      Section landing
    </BreadcrumbItem>
  </Breadcrumb>;

export default BreadcrumbBasic;
