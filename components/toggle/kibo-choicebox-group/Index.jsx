import React from "react";
import { useState } from "react";
export default function ChoiceboxGroup() {
  const [selected, select] = useState(0);
  return (
    <fieldset aria-label="通知偏好" className="grid w-[min(330px,89vw)] gap-2">
      {["全部通知", "仅重要通知", "静音"].map((title, i) => (
        <label
          key={title}
          className={
            "flex cursor-pointer items-center justify-between rounded-xl border px-4 py-2.5 " +
            (selected === i
              ? "border-blue-300 bg-blue-50"
              : "border-slate-200 bg-white")
          }
        >
          <span>
            <b className="block text-sm">{title}</b>
            <small className="text-slate-500">
              {
                [
                  "接收空间中的所有动态",
                  "只接收提及与任务提醒",
                  "暂停此空间的消息提醒",
                ][i]
              }
            </small>
          </span>
          <input
            type="radio"
            name="notifications"
            checked={selected === i}
            onChange={() => select(i)}
            className="size-4 accent-[#1a73e8]"
          />
        </label>
      ))}
    </fieldset>
  );
}
