import React from "react";
import { useLayoutEffect, useState, useRef } from "react";
import { Pagination, PaginationVariant } from "@patternfly/react-core/dist/esm/components/Pagination/Pagination.js";
import { Gallery } from "@patternfly/react-core/dist/esm/layouts/Gallery/Gallery.js";
import { GalleryItem } from "@patternfly/react-core/dist/esm/layouts/Gallery/GalleryItem.js";
import { Card } from "@patternfly/react-core/dist/esm/components/Card/Card.js";
import { CardBody } from "@patternfly/react-core/dist/esm/components/Card/CardBody.js";
const useIsStuckFromScrollParent = ({
  shouldTrack,
  scrollParentRef
}) => {
  const [isStuck, setIsStuck] = useState(false);
  useLayoutEffect(() => {
    if (!shouldTrack) {
      setIsStuck(false);
      return;
    }
    const scrollElement = scrollParentRef.current;
    if (!scrollElement) {
      setIsStuck(false);
      return;
    }
    const syncFromScroll = () => {
      setIsStuck(scrollElement.scrollTop + scrollElement.clientHeight < scrollElement.scrollHeight);
    };
    syncFromScroll();
    scrollElement.addEventListener("scroll", syncFromScroll, { passive: true });
    return () => scrollElement.removeEventListener("scroll", syncFromScroll);
  }, [shouldTrack, scrollParentRef]);
  return isStuck;
};
export const PaginationDynamicStickyBottom = () => {
  const scrollParentRef = useRef(null);
  const isStickyStuck = useIsStuckFromScrollParent({ shouldTrack: true, scrollParentRef });
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(50);
  const itemCount = 523;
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
          <CardBody>This is card {(page - 1) * perPage + index + 1}</CardBody>
        </Card>
      </GalleryItem>);
  };
  return <div ref={scrollParentRef} style={{ overflowY: "scroll", height: "400px" }}>
      <Gallery hasGutter>{buildCards()}</Gallery>
      <Pagination
    itemCount={itemCount}
    perPage={perPage}
    page={page}
    onSetPage={onSetPage}
    widgetId="dynamic-sticky-bottom-example"
    onPerPageSelect={onPerPageSelect}
    variant={PaginationVariant.bottom}
    isStickyBase
    isStickyStuck={isStickyStuck}
  />
    </div>;
};

export default PaginationDynamicStickyBottom;
