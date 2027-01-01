import React from "react";
"use client";
import {
  Breadcrumbs as RACBreadcrumbs,
  Breadcrumb as RACBreadcrumb,
  Link
} from "react-aria-components/Breadcrumbs";
import { ChevronRight } from "lucide-react";
import "./Breadcrumbs.css";
export function Breadcrumbs(props) {
  return <RACBreadcrumbs {...props} />;
}
export function Breadcrumb(props) {
  return <RACBreadcrumb {...props}>
      {({ isCurrent }) => <>
          <Link {...props} />
          {!isCurrent && <ChevronRight size={14} />}
        </>}
    </RACBreadcrumb>;
}
