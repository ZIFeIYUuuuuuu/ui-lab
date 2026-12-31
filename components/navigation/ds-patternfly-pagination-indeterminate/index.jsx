import React from "react";
import { Fragment, useState } from "react";
import { Pagination } from "@patternfly/react-core/dist/esm/components/Pagination/Pagination.js";
export const PaginationIndeterminate = () => {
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
    toggleTemplate={({ firstIndex, lastIndex }) => <Fragment>
          <b>
            {firstIndex} - {lastIndex}
          </b>
          of
          <b>many</b>
        </Fragment>}
    widgetId="indeterminate-example"
    perPage={perPage}
    page={page}
    onSetPage={onSetPage}
    onPerPageSelect={onPerPageSelect}
  />;
};

export default PaginationIndeterminate;
