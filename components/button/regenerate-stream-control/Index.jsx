import React, { useEffect, useState } from "react";
import { motion } from "motion/react";

const row = "flex items-center justify-between gap-3";
const action = "rounded-full bg-[#1a73e8] px-4 py-2 text-sm text-white";

export default function RegenerateStreamControl() {
  const [begin, setBegin] = useState(() => null);
  const [elapsed, setElapsed] = useState(0);
  const running = begin !== null;
  function start() {
    setElapsed(0);
    setBegin(performance.now());
  }
  function stop() {
    setBegin(null);
  }
  useEffect(() => {
    if (begin === null) return;
    const timer = setInterval(() => {
      const time = performance.now() - begin;
      setElapsed(time);
      if (time >= 1850) setBegin(null);
    }, 35);
    return () => clearInterval(timer);
  }, [begin]);
  const answers = [
    "将任务拆成三个步骤，并为每一步指定负责人。",
    "从交付目标倒推，先明确截止日期，再分配工作。",
    "优先处理依赖项，然后并行推进剩余任务。",
  ];
  const [version, setVersion] = useState(0);
  const [copies, setCopies] = useState("复制");
  const [lengths, setLengths] = useState(answers.map((a) => a.length));
  const answer = answers[version].slice(
    0,
    running ? Math.ceil(elapsed / 65) : lengths[version],
  );
  return (
    <motion.section
      initial={{ opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-[450px] rounded-3xl border border-[#dadce0] bg-white p-5 text-[#202124]"
    >
      <p className="mb-5 min-h-12">{answer}</p>
      <div className={row}>
        <button
          className={action}
          onClick={() => {
            if (running) {
              setLengths(
                lengths.map((l, i) => (i === version ? answer.length : l)),
              );
              stop();
            } else {
              const next = (version + 1) % 3;
              setVersion(next);
              setLengths(
                lengths.map((l, i) => (i === next ? answers[next].length : l)),
              );
              setCopies("复制");
              start();
            }
          }}
        >
          {running ? "生成中 · 停止" : "重生成"}
        </button>
        {!running && (
          <>
            <button
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(answer);
                  setCopies("已复制");
                } catch {
                  setCopies("复制失败");
                }
              }}
            >
              {copies}
            </button>
            <button
              aria-label="上一版本"
              onClick={() => {
                setCopies("复制");
                setVersion((version + 2) % 3);
              }}
            >
              ‹
            </button>
          </>
        )}
        <span>{version + 1}/3</span>
        {!running && (
          <button
            aria-label="下一版本"
            onClick={() => {
              setCopies("复制");
              setVersion((version + 1) % 3);
            }}
          >
            ›
          </button>
        )}
      </div>
    </motion.section>
  );
}
