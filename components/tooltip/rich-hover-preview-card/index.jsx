import React, { useState } from "react";
import * as Hover from "@radix-ui/react-hover-card";
import "./styles.css";
export default function MemberPreview({
  preview = false,
  member = "林知",
  team = "设计系统组",
}) {
  const [following, follow] = useState(false);
  return (
    <article className="rich">
      <small>Workspace / 维护成员</small>
      <h2>组件规范</h2>
      <Hover.Root defaultOpen={preview} openDelay={300} closeDelay={220}>
        <Hover.Trigger asChild>
          <button>@{member}</button>
        </Hover.Trigger>
        <Hover.Content
          className="rich profile"
          side={preview ? "right" : "bottom"}
          sideOffset={6}
          collisionPadding={6}
        >
          <small>DESIGN SYSTEMS</small>
          <h2>{member}</h2>
          <p>{team} · 组件维护者</p>
          <button aria-pressed={following} onClick={() => follow(!following)}>
            {following ? "已关注" : "关注成员"}
          </button>
        </Hover.Content>
      </Hover.Root>
    </article>
  );
}
