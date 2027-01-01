import React from "react";
import { useState } from "react";
import { Pagination } from "@patternfly/react-core/dist/esm/components/Pagination/Pagination.js";
export const PaginationInset = () => {
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(20);
  const onSetPage = (_event, newPage) => {
    setPage(newPage);
  };
  const onPerPageSelect = (_event, newPerPage, newPage) => {
    setPerPage(newPerPage);
    setPage(newPage);
  };
  return <Pagination
    itemCount={523}
    perPage={perPage}
    page={page}
    onSetPage={onSetPage}
    widgetId="inset-example"
    onPerPageSelect={onPerPageSelect}
    inset={{
      default: "insetNone",
      md: "insetMd",
      lg: "inset2xl"
    }}
  />;
};

export default PaginationInset;
