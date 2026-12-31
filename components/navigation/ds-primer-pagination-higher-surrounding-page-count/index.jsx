import { Pagination } from "@primer/react";
import React from "react";

const Example = () => <Pagination pageCount={15} currentPage={5} surroundingPageCount={4} onPageChange={(e) => e.preventDefault()} />;
export default Example;
