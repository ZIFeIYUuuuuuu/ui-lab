import type { Adapter } from "./spec.ts";

export const ecosystemAdapters: Adapter[] = [
  { id: "react-bits", name: "React Bits", description: "React 动效与背景组件。源码适用 Commons Clause，站内仅登记公开元数据。",
    website: "https://reactbits.dev", repository: "https://github.com/DavidHDev/react-bits", defaultBranch: "main",
    documentation: "https://reactbits.dev", framework: "React", styling: ["Tailwind CSS", "CSS"],
    commit: "701a8acc34f718b305d1ff0cc7d4700df0e1f1c9", licenseFile: "LICENSE.md",
    metadataOnly: "React Bits 禁止组件本身单独、成组或以移植版本再分发。UI Lab 仅记录公开元数据。", entries: [] },
  { id: "animate-ui", name: "Animate UI", description: "React 动效原语及背景。Vue 与旧版本另计，React 源码登记受 Commons Clause 约束。",
    website: "https://animate-ui.com", repository: "https://github.com/imskyleen/animate-ui", defaultBranch: "main",
    documentation: "https://animate-ui.com/docs", framework: "React", styling: ["Tailwind CSS", "Unstyled"],
    commit: "9873c628afdcdb030e74dc2930774a2aa473bd39", licenseFile: "LICENSE.md",
    metadataOnly: "Animate UI 根目录与 React 包采用 Commons Clause，禁止再分发原组件。UI Lab 仅记录公开元数据。", entries: [] },
];
