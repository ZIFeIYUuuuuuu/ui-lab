import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Download, FileText, RotateCcw } from "lucide-react";

const base =
  "inline-flex items-center justify-center gap-3 rounded-full px-5 py-3 font-normal cursor-pointer";
const active = "bg-[#d3e3fd] text-[#041e49]";
const white = "border border-[#dadce0] bg-white text-[#202124]";
const blue = "bg-[#1a73e8] text-white hover:bg-[#1765cc]";

export default function DownloadProgressPill() {
  const [progress, setProgress] = useState(-1);
  const [url, setUrl] = useState("");
  const running = progress >= 0 && progress < 100;
  useEffect(() => {
    if (!running) return;
    const start = performance.now();
    const timer = setInterval(
      () =>
        setProgress(
          Math.min(100, Math.floor((performance.now() - start) / 15)),
        ),
      30,
    );
    return () => clearInterval(timer);
  }, [running]);
  useEffect(() => {
    if (progress !== 100) return;
    const file = URL.createObjectURL(
      new Blob(["UI Lab · 下载示例"], { type: "text/plain;charset=utf-8" }),
    );
    setUrl(file);
    const link = document.createElement("a");
    link.href = file;
    link.download = "ui-lab.txt";
    link.click();
    return () => URL.revokeObjectURL(file);
  }, [progress]);
  return (
    <div className="flex items-center gap-2">
      <button
        disabled={running}
        onClick={() =>
          progress === 100
            ? window.open(url, "_blank", "noopener")
            : setProgress(0)
        }
        className={
          base +
          " relative overflow-hidden " +
          (progress === 100 ? active : blue)
        }
      >
        {progress === 100 ? <FileText /> : <Download />}
        {running
          ? "下载中 " + progress + "%"
          : progress === 100
            ? "打开文件"
            : "下载文件"}
        {running && (
          <motion.span
            className="absolute bottom-0 left-0 h-1 bg-sky-300"
            animate={{ width: progress + "%" }}
          />
        )}
      </button>
      {progress === 100 && (
        <button
          className={base + " " + white}
          aria-label="重新下载"
          onClick={() => setProgress(-1)}
        >
          <RotateCcw size={16} />
        </button>
      )}
    </div>
  );
}
