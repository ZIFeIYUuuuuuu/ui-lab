import React from "react";
import { useState } from "react";
import { Pagination } from "@patternfly/react-core/dist/esm/components/Pagination/Pagination.js";
export const PaginationOffset = () => {
  const [offset, setOffset] = useState(7);
  const [perPage, setPerPage] = useState(20);
  const onSetPage = (_event, newPage, _perPage, startIdx) => {
    setOffset(startIdx || 0);
  };
  const onPerPageSelect = (_event, newPerPage) => {
    setPerPage(newPerPage);
    setOffset(0);
  };
  return <Pagination
    itemCount={523}
    perPage={perPage}
    offset={offset}
    onSetPage={onSetPage}
    widgetId="offset-pagination-example"
    onPerPageSelect={onPerPageSelect}
    ouiaId="PaginationOffset"
  />;
};

export default PaginationOffset;
