import { Pagination } from "@primer/react";
import React from "react";

const Example = () => <>
      <Pagination pageCount={15} currentPage={5} showPages={{ narrow: false }} onPageChange={(e) => e.preventDefault()} />
      <p>Page numbers are hidden on narrow viewports.</p>
    </>;
export default Example;
