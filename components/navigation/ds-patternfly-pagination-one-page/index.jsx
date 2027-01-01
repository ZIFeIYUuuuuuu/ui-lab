import React from "react";
import { useState } from "react";
import { Pagination } from "@patternfly/react-core/dist/esm/components/Pagination/Pagination.js";
export const PaginationOnePage = () => {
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
    itemCount={15}
    perPage={perPage}
    page={page}
    onSetPage={onSetPage}
    widgetId="one-page-example"
    onPerPageSelect={onPerPageSelect}
  />;
};

export default PaginationOnePage;
