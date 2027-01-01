import React from "react";
import { useRef, useState } from "react";
import { Table, Thead, Tbody, Tr, Th, Td } from "@patternfly/react-table";
import styles from "@patternfly/react-styles/css/components/Table/table";
export const TableDraggable = () => {
  const [draggedItemId, setDraggedItemId] = useState(null);
  const [draggingToItemIndex, setDraggingToItemIndex] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [itemOrder, setItemOrder] = useState(["row1", "row2", "row3"]);
  const [tempItemOrder, setTempItemOrder] = useState([]);
  const bodyRef = useRef(void 0);
  const onDragStart = (evt) => {
    evt.dataTransfer.effectAllowed = "move";
    evt.dataTransfer.setData("text/plain", evt.currentTarget.id);
    const draggedItemId2 = evt.currentTarget.id;
    evt.currentTarget.classList.add(styles.modifiers.ghostRow);
    evt.currentTarget.setAttribute("aria-pressed", "true");
    setDraggedItemId(draggedItemId2);
    setIsDragging(true);
  };
  const moveItem = (arr, i1, toIndex) => {
    const fromIndex = arr.indexOf(i1);
    if (fromIndex === toIndex) {
      return arr;
    }
    const temp = arr.splice(fromIndex, 1);
    arr.splice(toIndex, 0, temp[0]);
    return arr;
  };
  const move = (itemOrder2) => {
    const ulNode = bodyRef.current;
    const nodes = Array.from(ulNode.children);
    if (nodes.map((node) => node.id).every((id, i) => id === itemOrder2[i])) {
      return;
    }
    while (ulNode.firstChild) {
      ulNode.removeChild(ulNode.lastChild);
    }
    itemOrder2.forEach((id) => {
      ulNode.appendChild(nodes.find((n) => n.id === id));
    });
  };
  const onDragCancel = () => {
    Array.from(bodyRef.current.children).forEach((el) => {
      el.classList.remove(styles.modifiers.ghostRow);
      el.setAttribute("aria-pressed", "false");
    });
    setDraggedItemId(null);
    setDraggingToItemIndex(null);
    setIsDragging(false);
  };
  const onDragLeave = (evt) => {
    if (!isValidDrop(evt)) {
      move(itemOrder);
      setDraggingToItemIndex(null);
    }
  };
  const isValidDrop = (evt) => {
    const ulRect = bodyRef.current.getBoundingClientRect();
    return evt.clientX > ulRect.x && evt.clientX < ulRect.x + ulRect.width && evt.clientY > ulRect.y && evt.clientY < ulRect.y + ulRect.height;
  };
  const onDrop = (evt) => {
    if (isValidDrop(evt)) {
      setItemOrder(tempItemOrder);
    } else {
      onDragCancel();
    }
  };
  const onDragOver = (evt) => {
    evt.preventDefault();
    const curListItem = evt.target.closest("tr");
    if (!curListItem || !bodyRef.current.contains(curListItem) || curListItem.id === draggedItemId) {
      return null;
    } else {
      const dragId = curListItem.id;
      const newDraggingToItemIndex = Array.from(bodyRef.current.children).findIndex((item) => item.id === dragId);
      if (newDraggingToItemIndex !== draggingToItemIndex) {
        const tempItemOrder2 = moveItem([...itemOrder], draggedItemId, newDraggingToItemIndex);
        move(tempItemOrder2);
        setDraggingToItemIndex(newDraggingToItemIndex);
        setTempItemOrder(tempItemOrder2);
      }
    }
  };
  const onDragEnd = (evt) => {
    const target = evt.target;
    target.classList.remove(styles.modifiers.ghostRow);
    target.setAttribute("aria-pressed", "false");
    setDraggedItemId(null);
    setDraggingToItemIndex(null);
    setIsDragging(false);
  };
  const columns = ["Repositories", "Branches", "Pull requests", "Workspaces", "Last commit"];
  const rows = [
    {
      id: "row1",
      repository: "one",
      branch: "two",
      pullRequest: "three",
      workspace: "four",
      lastCommit: "five"
    },
    {
      id: "row2",
      repository: "one -2",
      branch: null,
      pullRequest: null,
      workspace: "four -2",
      lastCommit: "five -2"
    },
    {
      id: "row3",
      repository: "one - 3",
      branch: "two - 3",
      pullRequest: "three - 3",
      workspace: "four - 3",
      lastCommit: "five - 3"
    }
  ];
  return <Table aria-label="Draggable table" className={isDragging ? styles.modifiers.dragOver : ""}>
      <Thead>
        <Tr>
          <Th screenReaderText="Drag and drop" />
          {columns.map((column, columnIndex) => <Th key={columnIndex}>{column}</Th>)}
        </Tr>
      </Thead>
      <Tbody ref={bodyRef} onDragOver={onDragOver} onDrop={onDragOver} onDragLeave={onDragLeave}>
        {rows.map((row, rowIndex) => {
    const rowCellsToBuild = Object.keys(row).filter((rowCell) => rowCell !== "id");
    return <Tr key={rowIndex} id={row.id} draggable onDrop={onDrop} onDragEnd={onDragEnd} onDragStart={onDragStart}>
              <Td
      draggableRow={{
        id: `draggable-row-${row.id}`
      }}
    />
              {rowCellsToBuild.map((key, keyIndex) => <Td key={`${rowIndex}_${keyIndex}`} dataLabel={columns[keyIndex]}>
                  {row[key]}
                </Td>)}
            </Tr>;
  })}
      </Tbody>
    </Table>;
};

export default TableDraggable;
