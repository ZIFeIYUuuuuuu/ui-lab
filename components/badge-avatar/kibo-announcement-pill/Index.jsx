import React from "react";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
export default function AnnouncementPill() {
  const [index, setIndex] = useState(0);
  const notices = [
    ["新版本", "工作台 2.0 现已上线"],
    ["新功能", "共享空间支持实时协作"],
    ["更新", "查看本周改进记录"],
  ];
  return (
    <button
      onClick={() => setIndex((index + 1) % 3)}
      className="flex items-center gap-3 rounded-full border border-slate-200 bg-white p-1.5 pr-4 text-sm shadow-sm"
    >
      <b className="rounded-full bg-blue-50 px-3 py-1 text-blue-700">
        {notices[index][0]}
      </b>
      {notices[index][1]}
      <ArrowRight size={15} />
    </button>
  );
}
