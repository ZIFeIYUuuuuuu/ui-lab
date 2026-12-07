import React, { useEffect, useState } from "react";
import { RingLoader } from "react-spinners";
export default function OrbitStatus({ avoid = false }) {
  const [page, change] = useState(1),
    [active, setActive] = useState(false);
  useEffect(() => {
    if (page === 1) return;
    setActive(true);
    const id = setTimeout(() => setActive(false), 650);
    return () => clearTimeout(id);
  }, [page]);
  const speed = !avoid && active ? 2.5 : 1;
  return (
    <section className="fn-lab">
      <RingLoader color="#367759" size={76} speedMultiplier={speed} />
      <h3>第 {page} 页</h3>
      <output>环形标记 {speed}×</output>
      <button onClick={() => change((n) => n + 1)}>下一页</button>
    </section>
  );
}
