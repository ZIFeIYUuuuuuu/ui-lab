import React, { useState } from "react";
import {
  Disclosure,
  DisclosureButton,
  DisclosurePanel,
} from "@headlessui/react";
import "./styles.css";

export default function ReviewDisclosure({ avoid = false }) {
  const [signed, sign] = useState(false);
  return (
    <section className="fn-paper">
      <h3>工单还差一项审批</h3>
      <button onClick={() => sign(true)} disabled={signed}>
        {signed ? "样张已核对" : "核对样张"}
      </button>
      <Disclosure>
        <DisclosureButton style={{ fontWeight: avoid ? 750 : 400 }}>
          查看背景
        </DisclosureButton>
        <DisclosurePanel style={{ color: avoid ? "#111" : "#546354" }}>
          印刷工作室 · 本周三前核对纸张规格和版次。
        </DisclosurePanel>
      </Disclosure>
    </section>
  );
}
