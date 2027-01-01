import React from "react";
import { Skeleton, SkeletonItem } from "@fluentui/react-skeleton";
export const Default = (props) => <Skeleton {...props} aria-label="Loading Content">
    <SkeletonItem />
  </Skeleton>;

export default Default;
