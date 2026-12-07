import React, { useState } from "react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  arrayMove,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
const tasks = ["校订封面标题", "复核访谈引文", "交付排版清样"];
function Row({ name, index }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: name });
  return (
    <div
      ref={setNodeRef}
      className="line"
      style={{
        position: "relative",
        transform:
          transform && `translate3d(${transform.x}px,${transform.y}px,0)`,
        transition,
        zIndex: isDragging ? 1 : 0,
        boxShadow: isDragging ? "0 5px 15px #0002" : undefined,
      }}
    >
      <code>0{index + 1}</code>
      <strong>{name}</strong>
      <button
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        aria-label={"调整顺序 " + name}
        style={{ touchAction: "none", cursor: "grab" }}
      >
        ⠿
      </button>
    </div>
  );
}
export default function SortableKanbanList({ initialTasks = tasks }) {
  const [items, set] = useState(initialTasks);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );
  return (
    <section className="sortable-kanban-list">
      <h2>
        任务优先级 <small>QUEUE / {items.length}</small>
      </h2>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={({ active, over }) => {
          if (over)
            set((list) =>
              arrayMove(list, list.indexOf(active.id), list.indexOf(over.id)),
            );
        }}
      >
        <SortableContext items={items} strategy={verticalListSortingStrategy}>
          {items.map((name, index) => (
            <Row key={name} {...{ name, index }} />
          ))}
        </SortableContext>
      </DndContext>
    </section>
  );
}
