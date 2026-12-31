import React, { useState } from "react";
import { Pagination } from "@primer/react";

const Example = () => {
  const [page, setPage] = useState(2);
  return <Pagination
    pageCount={15}
    currentPage={page}
    onPageChange={(e, n) => {
      e.preventDefault();
      setPage(n);
    }}
    showPages={{ narrow: false }}
  />;
};
export default Example;
