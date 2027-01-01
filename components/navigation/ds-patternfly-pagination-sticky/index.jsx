import React from "react";
import { Fragment, useState } from "react";
import { Pagination, PaginationVariant } from "@patternfly/react-core/dist/esm/components/Pagination/Pagination.js";
import { Gallery } from "@patternfly/react-core/dist/esm/layouts/Gallery/Gallery.js";
import { GalleryItem } from "@patternfly/react-core/dist/esm/layouts/Gallery/GalleryItem.js";
import { Card } from "@patternfly/react-core/dist/esm/components/Card/Card.js";
import { CardBody } from "@patternfly/react-core/dist/esm/components/Card/CardBody.js";
export const PaginationSticky = () => {
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(100);
  const [isTopSticky, setIsTopSticky] = useState(true);
  const itemCount = 523;
  const onToggleSticky = () => {
    setIsTopSticky((prev) => !prev);
  };
  const onSetPage = (_event, newPage) => {
    setPage(newPage);
  };
  const onPerPageSelect = (_event, newPerPage, newPage) => {
    setPerPage(newPerPage);
    setPage(newPage);
  };
  const buildCards = () => {
    const numberOfCards = (page - 1) * perPage + perPage - 1 >= itemCount ? itemCount - (page - 1) * perPage : perPage;
    return Array.from({ length: numberOfCards }).map((_value, index) => <GalleryItem key={index}>
        <Card>
          <CardBody>This is a card</CardBody>
        </Card>
      </GalleryItem>);
  };
  return isTopSticky ? <Fragment>
      <Pagination
    itemCount={itemCount}
    perPage={perPage}
    page={page}
    onSetPage={onSetPage}
    widgetId="pagination-options-menu-top"
    onPerPageSelect={onPerPageSelect}
    isSticky
  >
        <button onClick={onToggleSticky}>Toggle to bottom position</button>
      </Pagination>
      <Gallery hasGutter>{buildCards()}</Gallery>
    </Fragment> : <Fragment>
      <Gallery hasGutter>{buildCards()}</Gallery>
      <Pagination
    itemCount={itemCount}
    perPage={perPage}
    page={page}
    onSetPage={onSetPage}
    widgetId="pagination-options-menu-top"
    onPerPageSelect={onPerPageSelect}
    isSticky
    variant={PaginationVariant.bottom}
  >
        <button onClick={onToggleSticky}>Toggle to top position</button>
      </Pagination>
    </Fragment>;
};

export default PaginationSticky;
