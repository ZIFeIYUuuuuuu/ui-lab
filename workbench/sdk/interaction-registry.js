// Shared contract for the inspector, draw pipeline and the standalone runtime.
// Parameters are reviewed alongside exact source bytes. A digest change requires review.
export const groups = {
  segments: {
    selector:
      "div:has(> button[aria-pressed]),nav:has(> button[aria-pressed]),[role=tablist],[role=group]",
    members: ":scope>button[aria-pressed],:scope>button[aria-selected]",
    min: 2,
    role: "toolbar",
    label: "分段筛选",
  },
  tools: {
    selector:
      "[role=toolbar],form:has(textarea)>*,[class$=tools i],[class*=toolbar i]",
    members: ":scope>button",
    min: 2,
    role: "toolbar",
    label: "操作工具栏",
  },
  button: {
    selector: "button",
    members: "",
    min: 1,
    role: "button",
    label: "按钮",
  },
  disclosure: {
    selector:
      ":is(section,nav,aside,div):has(>button[type=button][aria-expanded]),:is(section,nav,aside,div):has(>details>summary)",
    members: ":scope>button[type=button][aria-expanded],:scope>details>summary",
    min: 2,
    role: "panel",
    label: "展开组",
  },
  cards: {
    selector:
      ":is(div,section,main):has(>a>article),:is(div,section,main):has(>article a[href])",
    members: ":scope>a[href]>article,:scope>article:has(a[href])",
    min: 2,
    role: "list",
    label: "同组卡片",
  },
};
export const recipes = {
  slide: {
    id: "tabs/sliding-segmented",
    group: "segments",
    handler: "segment",
    name: "共享滑块",
    hint: "点击切换，方向键移动焦点，回车确认",
    conflicts: ["motion", "color"],
    source: {
      file: "index.jsx",
      digest:
        "12e87fb712ca751a4ea286d22f3790ba91f2af9ce18e1a39f01ee303e517249c",
    },
    params: {
      spring: {
        stiffness: 520,
        damping: 38,
      },
    },
  },
  rubber: {
    id: "tabs/rb-rubber-segment",
    group: "segments",
    handler: "source",
    name: "弹性拖选",
    hint: "源码迁移后拖动到另一项，松手立即选中，支持点击与键盘",
    conflicts: ["motion", "color"],
    source: {
      file: "RubberSegment.jsx",
      digest:
        "35489f6c3c59dae1cd98d82c11e69f3ecee3cfb831bec70278365d07caac0bcf",
    },
    params: {},
  },
  prism: {
    id: "tabs/chromatic-segmented-capsule",
    group: "segments",
    handler: "segment",
    name: "色散胶囊",
    hint: "切换阶段，看胶囊伸缩和两侧色散",
    conflicts: ["motion", "color"],
    source: {
      file: "index.js",
      digest:
        "56a54af6f92c3d6728a0f1a65c4dcda09d318b7406795b1a2e61a718d90a6196",
    },
    params: {
      tilt: 0.05,
      shift: 0.2,
      timing: {
        duration: 370,
        easing: "ease-out",
      },
    },
    options: {
      dispersion: true,
    },
  },
  warm: {
    id: "tooltip/rb-warm-tooltip",
    group: "tools",
    handler: "hint",
    name: "连续悬停",
    hint: "悬停首项后移向相邻工具，提示跟随",
    conflicts: ["motion", "color"],
    source: {
      file: "WarmTooltip.jsx",
      digest:
        "bec4e1fa39b681da5b4e88bde945f374bb87fe734ef745ab44ca82f8ac1bdcba",
    },
    params: {
      step: 400,
      cap: 300,
      travel: 320,
      spring: {
        duration: 320,
        bounce: 0.1,
      },
    },
    options: {
      darkTip: true,
    },
  },
  grace: {
    id: "tooltip/shared-grace-tooltip",
    group: "tools",
    handler: "hint",
    name: "宽限提示",
    hint: "悬停或键盘聚焦，短暂移开后返回，Esc 关闭",
    conflicts: ["motion", "color"],
    source: {
      file: "index.jsx",
      digest:
        "a505978594a88756ab4ebac7701c977148833a69bb7efa4bf1fc3c59fb6761cb",
    },
    params: {
      step: 380,
      cap: 400,
      reach: 10,
      timing: {
        duration: 120,
        easing: "ease-out",
      },
    },
  },
  palette: {
    id: "command/quick-command-palette",
    group: "tools",
    handler: "finder",
    name: "命令面板",
    hint: "点查找工具，或工具栏聚焦时按 ⌘/Ctrl K，回车定位",
    conflicts: ["motion", "layout", "color"],
    source: {
      file: "index.jsx",
      digest:
        "e4cafd5f6988a6537dc7296a45be4eaf6a5490b9d58a21a9ab98ceabfd78baf0",
    },
    params: {
      timing: {
        duration: 160,
        easing: "ease-out",
      },
    },
  },
  outline: {
    id: "button/rep-live-hover-draw-outline",
    group: "button",
    handler: "pointer",
    name: "沿边描线",
    hint: "悬停或键盘聚焦，看四条边依次绘制",
    conflicts: ["motion", "color"],
    submit: true,
    source: {
      file: "style.css",
      digest:
        "e969ef1063fff745f5a29cca15d092b2b50cb3dc8e7b6eebafba398c5b22337d",
    },
    params: {
      timing: {
        duration: 100,
        easing: "cubic-bezier(.4,0,.2,1)",
      },
    },
    options: {
      trace: true,
      styledRadius: 7,
    },
  },
  beam: {
    id: "button/rep-live-hover-spotlight",
    group: "button",
    handler: "pointer",
    name: "横向聚光",
    hint: "在按钮上左右移动，观察光带追随",
    conflicts: ["motion", "color"],
    source: {
      file: "style.css",
      digest:
        "850ff4413090c545618fb8d1f99292a3f3d71726eea0dc01a81bb89a37853145",
    },
    params: {
      width: 128,
      timing: {
        duration: 250,
        easing: "ease-out",
      },
    },
    options: {
      horizontal: true,
    },
  },
  magnet: {
    id: "button/sui-magnetic-btn",
    group: "button",
    handler: "pointer",
    name: "磁吸回弹",
    hint: "移动到按钮边缘，再移出看回弹",
    conflicts: ["motion", "layout"],
    source: {
      file: "index.tsx",
      digest:
        "4443c854c2b0725abf3524ca731d2f1b1c54fee55e5d742975bc34cdb4eab9c1",
    },
    params: {
      limit: 150,
      reach: 0.3,
      spring: {
        bounce: 0.1,
        duration: 400,
      },
    },
    options: {
      translate: true,
    },
  },
  fluid: {
    id: "tabs/an-fluid-tabs",
    group: "disclosure",
    handler: "disclosure",
    name: "滑动焦点",
    hint: "移过或聚焦不同任务，再点开一项",
    conflicts: ["motion", "color"],
    source: {
      file: "fluid-tabs.tsx",
      digest:
        "bb62e427ed77d9877df93331ed88c24b8ccd2bb814dc8b05ba4e6975cb2963d6",
    },
    params: {
      spring: {
        stiffness: 380,
        damping: 34,
        mass: 0.75,
      },
    },
    options: {
      trackFocus: true,
    },
  },
  direction: {
    id: "tabs/cui-direction-tabs",
    group: "disclosure",
    handler: "disclosure",
    name: "方向切换",
    hint: "依次点开左右两项，观察内容进入方向",
    conflicts: ["motion", "layout"],
    source: {
      file: "direction-aware-tabs.tsx",
      digest:
        "a0447b8bde0b1a6df61d8ba09072de411b4125449b463c2a45b6cec2b98ad5ff",
    },
    params: {
      travel: 300,
      spring: {
        duration: 400,
        bounce: 0.2,
      },
    },
    options: {
      styledRadius: 9,
    },
  },
  expand: {
    id: "toolbar/dynamic-expandable-toolbar",
    group: "disclosure",
    handler: "disclosure",
    name: "弹性展开",
    hint: "查找任务 · 回车定位，Esc 返回",
    short: "点开、收起同一项，观察工具区伸缩",
    conflicts: ["motion", "layout", "color"],
    source: {
      file: "index.jsx",
      digest:
        "12d962e29457c25018b46a8a11c0dce58f923afd508d7571943dbf4974d1affb",
    },
    params: {
      width: 280,
      spring: {
        stiffness: 380,
        damping: 32,
      },
    },
    options: {
      taskFinder: true,
    },
  },
  locate: {
    id: "command/kk-action-search-bar",
    group: "cards",
    handler: "finder",
    name: "本页定位",
    hint: "搜索当前列表，用上下键选中，回车定位原卡片",
    conflicts: ["motion", "layout", "color"],
    source: {
      file: "action-search-bar.tsx",
      digest:
        "d7a36e62697b8c02e00b208b0b56bada9d26d54b6a7cea913a115d95b3d06d50",
    },
    params: {
      spring: {
        bounce: 0,
        duration: 320,
      },
    },
  },
  glow: {
    id: "card/rb-spotlight-card",
    group: "cards",
    handler: "pointer",
    name: "聚光边框",
    hint: "在卡片内移动，观察光晕和边缘亮度",
    conflicts: ["motion", "color"],
    source: {
      file: "SpotlightCard.jsx",
      digest:
        "e0b91ba07c173c98b87b44ec451d0243fe0a3edc67864e2779ad8507d455af67",
    },
    params: {
      width: 240,
      timing: {
        duration: 81,
        easing: "ease-out",
      },
    },
    options: {
      columns: 3,
    },
  },
  reflow: {
    id: "data-list/sui-pinned-list",
    group: "cards",
    handler: "reflow",
    name: "错峰重排",
    hint: "点图钉临时置顶，筛选或切版后重置",
    short: "筛选后恢复全部，观察卡片依次进入",
    conflicts: ["motion", "layout", "color"],
    source: {
      file: "index.tsx",
      digest:
        "ccadcac26438110993e7d583ed14a372fddf7fc7fa950dcda941b7e62e6a0ff6",
    },
    params: {
      limit: 5,
      step: 0.025,
      cap: 0.1,
      spring: {
        bounce: 0.1,
        duration: 400,
      },
    },
    options: {
      styledRadius: 10,
    },
  },
  edge: {
    id: "card/rep-live-acet-direction-hover",
    group: "cards",
    handler: "tilt",
    name: "四向反馈",
    hint: "从不同边缘移入卡片，观察标题与内容反向错动",
    conflicts: ["motion", "layout", "color"],
    source: {
      file: "index.jsx",
      digest:
        "864cd0c98ef735d380bca615125b628ec6d3bc4394f8a162a6f39ddd756d6fab",
    },
    params: {
      reach: 20,
      timing: {
        duration: 400,
        easing: "ease-out",
      },
    },
    options: {
      directional: true,
      columns: 2,
    },
  },
  comet: {
    id: "card/rep-live-acet-comet-card",
    group: "cards",
    handler: "tilt",
    name: "弹簧倾斜",
    hint: "在卡片内移动指针，移出看回弹",
    conflicts: ["motion", "layout", "color"],
    source: {
      file: "index.jsx",
      digest:
        "7d81bfeb7bc09a589b3ded0c93cec7d8c5672440598d9ada3da87ca081c72a35",
    },
    params: {
      tilt: 36,
      shift: 40,
      spring: {
        stiffness: 200,
        damping: 22,
      },
    },
    options: {
      columns: 3,
    },
  },
};
export const interactionEntries = Object.entries(recipes).map(
  ([kind, recipe]) => ({ kind, ...recipe }),
);
export const byReference = new Map(
  interactionEntries.map((recipe) => [recipe.id, recipe]),
);
export function detectGroup(element) {
  for (const [key, group] of Object.entries(groups)) {
    if (!element.matches(group.selector)) continue;
    const count = group.members
      ? element.querySelectorAll(group.members).length
      : 1;
    if (count < group.min) continue;
    if (
      key === "cards" &&
      element.querySelectorAll(":scope>:not([data-uil-owned])").length !== count
    )
      continue;
    return { key, count, ...group };
  }
}
