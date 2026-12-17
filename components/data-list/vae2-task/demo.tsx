import React from "react";
import {
  Task,
  TaskTrigger,
  TaskContent,
  TaskItem,
  TaskItemFile,
} from "./index";

export default function Demo() {
  return (
    <Task defaultOpen>
      <TaskTrigger title="Review component files" />
      <TaskContent>
        <TaskItem>
          Implementation <TaskItemFile>index.tsx</TaskItemFile>
        </TaskItem>
        <TaskItem>
          Preview <TaskItemFile>demo.tsx</TaskItemFile>
        </TaskItem>
      </TaskContent>
    </Task>
  );
}
