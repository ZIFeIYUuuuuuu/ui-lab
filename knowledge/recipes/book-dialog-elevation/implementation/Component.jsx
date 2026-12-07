import React, { useState } from "react";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import "./styles.css";

export default function LayeredProofDialog({ avoid = false }) {
  const [level, set] = useState(0);
  return (
    <section className="fn-lab">
      <button onClick={() => set(1)}>打开校样</button>
      {[1, 2].map((n) => (
        <Dialog
          key={n}
          open={level >= n}
          onClose={() => set(n - 1)}
          slotProps={{
            paper: {
              style: {
                boxShadow: avoid
                  ? "none"
                  : n === 1
                    ? "0 4px 12px #203d2855"
                    : "0 15px 40px #10221588",
              },
            },
          }}
        >
          <DialogTitle>{n === 1 ? "校样详情" : "确认归档"}</DialogTitle>
          <DialogContent>
            {n === 1 ? (
              <button onClick={() => set(2)}>归档校样</button>
            ) : (
              <p>封面 · 第三稿</p>
            )}
            <button onClick={() => set(n - 1)}>返回</button>
          </DialogContent>
        </Dialog>
      ))}
    </section>
  );
}
