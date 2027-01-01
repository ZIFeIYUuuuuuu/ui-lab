import React from "react";
import { useState } from "react";
import { Pagination, PaginationVariant } from "@patternfly/react-core/dist/esm/components/Pagination/Pagination.js";
export const PaginationBottom = () => {
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const onSetPage = (_event, newPage) => {
    setPage(newPage);
  };
  const onPerPageSelect = (_event, newPerPage, newPage) => {
    setPerPage(newPerPage);
    setPage(newPage);
  };
  return <Pagination
    itemCount={333}
    widgetId="bottom-example"
    perPage={perPage}
    page={page}
    variant={PaginationVariant.bottom}
    onSetPage={onSetPage}
    onPerPageSelect={onPerPageSelect}
  />;
};

export default PaginationBottom;
