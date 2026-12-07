import board from "./board.html?raw";
import styles from "./board.css?inline";

export function mountSoundScene(host) {
  const root = host.attachShadow({ mode: "open" });
  root.innerHTML = "<style>" + styles + "</style>" + board;
  const $ = (selector) => root.querySelector(selector);
  const DURATION = 7000; // Timing basis for the opening keyframes.
  const LOCK_AT = 4760;
  // Each interval is shorter than the previous one until the fixed-rate section.
  const openingIntervals = [920, 820, 720, 620, 530, 450, 380, 330, 290];
  const minimumInterval = 260;
  const beatStarts = [0];
  for (const interval of openingIntervals)
    beatStarts.push(beatStarts.at(-1) + interval);
  function beatAt(time) {
    const plateau = beatStarts.at(-1);
    if (time >= plateau) {
      const tail = time - plateau;
      return [
        openingIntervals.length + Math.floor(tail / minimumInterval),
        tail % minimumInterval,
        minimumInterval,
      ];
    }
    const index = beatStarts.findLastIndex((start) => time >= start);
    return [index, time - beatStarts[index], openingIntervals[index]];
  }
  const randomGroups = { chat: [] };
  const starts = [0, 440, 920, 1390, 1870];
  const timeline = [];
  function animate(selector, frames) {
    const animation = $(selector).animate(frames, {
      duration: DURATION,
      fill: "both",
    });
    animation.pause();
    timeline.push(animation);
  }
  function variants(selector, states) {
    randomGroups.chat.push({ node: $(selector), states });
    const frames = [{ ...states[0], offset: 0 }];
    for (let i = 1; i < states.length; i++) {
      frames.push({
        ...states[i - 1],
        offset: starts[i] / DURATION,
        easing: "cubic-bezier(.25,.75,.3,1)",
      });
      frames.push({ ...states[i], offset: (starts[i] + 145) / DURATION });
    }
    frames.push({ ...states.at(-1), offset: 1 });
    animate(selector, frames);
  }
  const px = (n) => n + "px";
  const alpha = (values) => values.map((opacity) => ({ opacity }));
  const positions = (values) =>
    values.map(([left, top]) => ({ left: px(left), top: px(top) }));
  variants(
    ".chat",
    ["#ffffff", "#ffffff", "#f8fbff", "#ffffff", "#fbfdff"].map(
      (backgroundColor, i) => ({
        backgroundColor,
        borderColor: ["#e2e6eb", "#a8c8e4", "#dce7f2", "#d6dbe2", "#dce7f2"][i],
        borderRadius: px([16, 9, 17, 11, 14][i]),
      }),
    ),
  );
  variants(
    ".question",
    [
      [122, 126, 140, 12, "#2788ed", "#fff"],
      [17, 147, 134, 4, "#ffffff", "#297ac3"],
      [23, 143, 151, 19, "#e1efff", "#236caf"],
      [105, 131, 155, 5, "#384653", "#fff"],
      [122, 130, 140, 10, "#288ff2", "#fff"],
    ].map(([x, y, w, r, backgroundColor, color]) => ({
      left: px(x),
      top: px(y),
      width: px(w),
      borderRadius: px(r),
      backgroundColor,
      color,
    })),
  );
  variants(
    ".stamp",
    positions([
      [241, 158],
      [19, 179],
      [24, 174],
      [239, 162],
      [241, 161],
    ]),
  );
  variants(".speaker", alpha([0, 1, 1, 0, 0]));
  variants(
    ".answer span",
    [
      ["0px", "transparent", "transparent"],
      ["7px 9px", "#fff", "#dfe3e8"],
      ["7px 9px", "#eaf4ff", "#d5e8fb"],
      ["4px 0px", "transparent", "transparent"],
      ["0px", "transparent", "transparent"],
    ].map(([padding, backgroundColor, borderColor]) => ({
      padding,
      backgroundColor,
      borderColor,
      borderRadius: "7px",
    })),
  );
  variants(".badge", alpha([1, 0, 1, 0, 1]));
  variants(
    ".composer",
    [
      [36, 10, "#eceef1"],
      [39, 21, "#f7f9fb"],
      [92, 13, "#eef2f7"],
      [46, 5, "#ffffff"],
      [38, 10, "#e9ecf0"],
    ].map(([h, r, backgroundColor]) => ({
      height: px(h),
      borderRadius: px(r),
      backgroundColor,
    })),
  );
  variants(
    ".placeholder",
    positions([
      [26, 9],
      [27, 11],
      [12, 10],
      [14, 14],
      [26, 11],
    ]),
  );
  variants(
    ".clip",
    positions([
      [8, 10],
      [9, 12],
      [12, 64],
      [181, 15],
      [8, 11],
    ]),
  );
  variants(
    ".send",
    [
      [4, 3, 29, 28, 6, "#79b6fb"],
      [4, 4, 29, 29, 18, "#4294eb"],
      [6, 7, 61, 24, 14, "#2988e6"],
      [4, 4, 51, 36, 5, "#34465b"],
      [4, 4, 28, 28, 6, "#62acf5"],
    ].map(([r, b, w, h, round, backgroundColor]) => ({
      right: px(r),
      bottom: px(b),
      width: px(w),
      height: px(h),
      borderRadius: px(round),
      backgroundColor,
    })),
  );
  variants(
    ".send b",
    [0, 0, 24, 23, 0].map((w) => ({ maxWidth: px(w), opacity: w ? 1 : 0 })),
  );
  variants(
    ".top",
    ["#fff", "#f8fafc", "#e8f4ff", "#f7f8fa", "#eaf5ff"].map(
      (backgroundColor) => ({ backgroundColor }),
    ),
  );

  const stages = [
    [".chat", 2010],
    [".notice", 2220],
    [".editor", 2520],
    [".settings", 2820],
    [".pills", 3120],
    [".icons", 3390],
    [".menu", 3660],
    [".files", 3950],
    [".delete", 4230],
    [".meter", 3260],
    [".transport", 3470],
    [".counter", 3640],
    [".markers", 4250],
    [".tracks", 4430],
  ];
  for (const [selector, start] of stages.slice(1)) {
    animate(selector, [
      { offset: 0, opacity: 0, transform: "translateY(7px)" },
      {
        offset: (start - 670) / DURATION,
        opacity: 0,
        transform: "translateY(7px)",
      },
      {
        offset: (start - 140) / DURATION,
        opacity: 1,
        transform: "translateY(0)",
      },
      { offset: 1, opacity: 1, transform: "translateY(0)" },
    ]);
  }
  animate(".track i", [
    { offset: 0, width: "18%" },
    { offset: 0.4, width: "18%" },
    { offset: 0.49, width: "70%" },
    { offset: 1, width: "70%" },
  ]);
  // The first state of each side panel matches the settled opening shot.
  function panel(group, selector, states) {
    (randomGroups[group] ??= []).push({ node: $(selector), states });
  }
  panel("mixer", ".settings", [
    { backgroundColor: "#fff", borderRadius: "15px", padding: "20px" },
    { backgroundColor: "#edf5ff", borderRadius: "27px", padding: "24px" },
    { backgroundColor: "#e8edf3", borderRadius: "7px", padding: "15px" },
  ]);
  panel("mixer", ".settings .switches", [
    {
      gap: "23px",
      justifyContent: "flex-start",
      backgroundColor: "transparent",
      padding: "0px",
    },
    {
      gap: "35px",
      justifyContent: "center",
      backgroundColor: "#fff",
      padding: "7px",
    },
    {
      gap: "10px",
      justifyContent: "flex-end",
      backgroundColor: "#d6e0ec",
      padding: "4px",
    },
  ]);
  panel("mixer", ".settings .track", [
    { height: "10px", borderRadius: "9px" },
    { height: "21px", borderRadius: "4px" },
    { height: "6px", borderRadius: "2px" },
  ]);
  panel("mixer", ".settings .segments", [
    { borderRadius: "9px", backgroundColor: "#f1f3f6", padding: "6px" },
    { borderRadius: "24px", backgroundColor: "#c7dcf4", padding: "11px" },
    { borderRadius: "2px", backgroundColor: "#fff", padding: "4px" },
  ]);
  panel("notes", ".editor", [
    { borderRadius: "15px", backgroundColor: "#fff", padding: "18px" },
    { borderRadius: "7px", backgroundColor: "#eef3f8", padding: "15px" },
    { borderRadius: "26px", backgroundColor: "#f2f7fd", padding: "21px" },
  ]);
  panel("notes", ".editor h2", [
    { fontSize: "20px", textAlign: "left", margin: "12px 0px" },
    { fontSize: "26px", textAlign: "center", margin: "3px 0px" },
    { fontSize: "17px", textAlign: "left", margin: "6px 0px" },
  ]);
  panel("notes", ".editor .area", [
    { height: "60px", borderRadius: "7px", backgroundColor: "#f0f2f4" },
    { height: "81px", borderRadius: "2px", backgroundColor: "#fff" },
    { height: "48px", borderRadius: "13px", backgroundColor: "#dfeaf4" },
  ]);
  panel("notes", ".actions", [
    { textAlign: "right", padding: "0px" },
    { textAlign: "left", padding: "0px" },
    { textAlign: "center", padding: "3px" },
  ]);
  panel("meter", ".channels", [
    {
      padding: "0px",
      backgroundColor: "transparent",
      borderRadius: "0px",
      gap: "6px",
    },
    {
      padding: "6px 10px",
      backgroundColor: "#cde5fb",
      borderRadius: "9px",
      gap: "3px",
    },
    {
      padding: "4px 12px",
      backgroundColor: "#e0e8f0",
      borderRadius: "18px",
      gap: "8px",
    },
  ]);
  panel("meter", ".channels i", [
    { height: "9px", width: "85%" },
    { height: "5px", width: "67%" },
    { height: "14px", width: "52%" },
  ]);
  panel("transport", ".deck b", [
    {
      width: "56px",
      height: "36px",
      borderRadius: "18px",
      backgroundColor: "#368ad8",
    },
    {
      width: "108px",
      height: "33px",
      borderRadius: "5px",
      backgroundColor: "#344d65",
    },
    {
      width: "36px",
      height: "36px",
      borderRadius: "50%",
      backgroundColor: "#509be1",
    },
  ]);
  panel("transport", ".deck", [
    { gap: "10px" },
    { gap: "4px" },
    { gap: "28px" },
  ]);
  panel("counter", ".digits", [
    {
      fontSize: "27px",
      padding: "0px",
      backgroundColor: "transparent",
      color: "#374758",
      borderRadius: "0px",
    },
    {
      fontSize: "22px",
      padding: "5px 10px",
      backgroundColor: "#314455",
      color: "#fff",
      borderRadius: "5px",
    },
    {
      fontSize: "30px",
      padding: "0px 6px",
      backgroundColor: "#e0f0fe",
      color: "#246cab",
      borderRadius: "11px",
    },
  ]);
  panel("markers", ".marker-strip", [
    { padding: "0px", backgroundColor: "transparent", borderRadius: "0px" },
    { padding: "5px 16px", backgroundColor: "#d3e9fb", borderRadius: "18px" },
    { padding: "2px 26px", backgroundColor: "#e4e9f0", borderRadius: "4px" },
  ]);
  panel("tracks", ".routing", [
    { gap: "10px", flexDirection: "row" },
    { gap: "3px", flexDirection: "column" },
    { gap: "21px", flexDirection: "row-reverse" },
  ]);
  panel("tracks", ".routing b", [
    { padding: "5px 12px", backgroundColor: "#e2f0fc", color: "#31638b" },
    { padding: "1px 23px", backgroundColor: "#354d63", color: "#fff" },
    { padding: "5px 6px", backgroundColor: "#e2e8ed", color: "#3f4854" },
  ]);
  panel("notice", ".notice", [
    {
      padding: "14px",
      gap: "9px",
      borderRadius: "15px",
      backgroundColor: "#fff",
    },
    {
      padding: "12px 23px",
      gap: "18px",
      borderRadius: "32px",
      backgroundColor: "#e3eff9",
    },
    {
      padding: "17px 11px",
      gap: "5px",
      borderRadius: "6px",
      backgroundColor: "#f0f3f6",
    },
  ]);
  panel("notice", ".notice i", [
    { width: "26px", borderRadius: "50%" },
    { width: "40px", borderRadius: "8px" },
    { width: "20px", borderRadius: "4px" },
  ]);
  panel("pills", ".pills", [
    {
      padding: "0px",
      gap: "0px",
      borderRadius: "0px",
      backgroundColor: "transparent",
    },
    {
      padding: "5px 12px",
      gap: "7px",
      borderRadius: "20px",
      backgroundColor: "#d5e7f4",
    },
    {
      padding: "3px 4px",
      gap: "13px",
      borderRadius: "4px",
      backgroundColor: "#e5e9ef",
    },
  ]);
  panel("tools", ".icons", [
    { padding: "13px", textAlign: "left", borderRadius: "15px" },
    { padding: "9px", textAlign: "center", borderRadius: "26px" },
    { padding: "15px", textAlign: "right", borderRadius: "6px" },
  ]);
  for (const selector of [
    ".icons div:first-of-type",
    ".icons div:last-of-type",
  ]) {
    panel("tools", selector, [
      {
        backgroundColor: "transparent",
        letterSpacing: "3px",
        borderRadius: "0px",
      },
      {
        backgroundColor: "#dceffb",
        letterSpacing: "5px",
        borderRadius: "12px",
      },
      { backgroundColor: "#edf2f6", letterSpacing: "1px", borderRadius: "4px" },
    ]);
  }
  for (const selector of [".menu p:first-of-type", ".menu p:last-of-type"]) {
    panel("index", selector, [
      {
        padding: "0px",
        borderLeft: "0px solid transparent",
        backgroundColor: "transparent",
      },
      {
        padding: "2px 8px",
        borderLeft: "3px solid #5c9cd0",
        backgroundColor: "#eef6fc",
      },
      {
        padding: "1px 13px",
        borderLeft: "0px solid transparent",
        backgroundColor: "#e2eaf0",
      },
    ]);
  }
  panel("master", ".files p", [
    {
      padding: "10px 5px",
      borderRadius: "6px",
      backgroundColor: "#f4f5f7",
      marginTop: "5px",
    },
    {
      padding: "5px 14px",
      borderRadius: "21px",
      backgroundColor: "#dceaf6",
      marginTop: "18px",
    },
    {
      padding: "13px 9px",
      borderRadius: "2px",
      backgroundColor: "#e5e6eb",
      marginTop: "2px",
    },
  ]);
  panel("memo", ".delete", [
    {
      padding: "13px",
      borderRadius: "15px",
      backgroundColor: "#fff",
      textAlign: "left",
    },
    {
      padding: "9px 17px",
      borderRadius: "7px",
      backgroundColor: "#edf3f9",
      textAlign: "center",
    },
    {
      padding: "16px",
      borderRadius: "23px",
      backgroundColor: "#f4f1ed",
      textAlign: "left",
    },
  ]);
  panel("memo", ".delete>b", [
    { transform: "translateX(0px)", borderRadius: "12px" },
    { transform: "translateX(-55px)", borderRadius: "4px" },
    { transform: "translateX(-95px)", borderRadius: "12px" },
  ]);

  const groups = Object.keys(randomGroups);
  const initial = Object.fromEntries(
    groups.map((group) => [group, group === "chat" ? 4 : 0]),
  );
  const fanout = [1, 1, 2, 2, 3, 3, 5, 8, 11];
  const phaseSpread = 84; // Milliseconds from the earliest onset to the latest.
  let openingBeats, seed, phaseOffsets;
  const players = groups.map((group, i) => ({
    group,
    i,
    index: -1,
    effects: [],
  }));

  function resetScore() {
    seed = crypto.getRandomValues(new Uint32Array(1))[0];
    const phaseOrder = groups
      .map((_, i) => i)
      .sort((a, b) => noise(a, -2) - noise(b, -2));
    phaseOffsets = [];
    phaseOrder.forEach((groupIndex, rank) => {
      phaseOffsets[groupIndex] = Math.round(
        (phaseSpread * rank) / (groups.length - 1),
      );
    });
    openingBeats = [];
    let prior = initial;
    for (const count of fanout) {
      const after = { ...prior };
      const pool = groups.slice();
      for (let i = 0; i < count; i++) {
        const pick = i + Math.floor(Math.random() * (pool.length - i));
        [pool[i], pool[pick]] = [pool[pick], pool[i]];
        const group = pool[i];
        const choices = randomGroups[group][0].states.length;
        after[group] =
          (prior[group] + 1 + Math.floor(Math.random() * (choices - 1))) %
          choices;
      }
      openingBeats.push({ prior, after });
      prior = after;
    }
  }

  // Address the sustained section by beat so replaying a seek restores the same
  // composition without retaining an ever-growing history of fourteen cards.
  function noise(groupIndex, beat) {
    let x =
      seed ^
      Math.imul(groupIndex + 1, 0x9e3779b1) ^
      Math.imul(beat + 1, 0x85ebca77);
    x = Math.imul(x ^ (x >>> 16), 0x21f0aaad);
    x = Math.imul(x ^ (x >>> 15), 0x735a2d97);
    return (x ^ (x >>> 15)) >>> 0;
  }
  function fullVariant(group, i, step) {
    const settled = openingBeats.at(-1).after[group];
    if (step < 0) return settled;
    const n = randomGroups[group][0].states.length;
    if (step % 2 === 1) return noise(i, step) % n;
    const previous = step === 0 ? settled : noise(i, step - 1) % n;
    const next = noise(i, step + 1) % n;
    const choices = Array.from({ length: n }, (_, k) => k).filter(
      (k) => k !== previous && k !== next,
    );
    return choices[noise(i, step) % choices.length];
  }

  function selectPose(player, index) {
    player.index = index;
    if (index < 0) {
      for (const effect of player.effects) effect.cancel();
      player.effects = [];
      return;
    }
    const { group, i } = player;
    const opening = openingBeats[index];
    const step = index - openingBeats.length;
    const from = opening
      ? opening.prior[group]
      : fullVariant(group, i, step - 1);
    const to = opening ? opening.after[group] : fullVariant(group, i, step);
    player.active = from !== to;
    randomGroups[group].forEach(({ node, states }, j) => {
      const frames = [states[from], states[to]];
      let effect = player.effects[j];
      if (effect) {
        effect.effect.setKeyframes(frames);
      } else {
        effect = node.animate(frames, {
          duration: 1000,
          easing: "cubic-bezier(.22,.7,.25,1)",
          fill: "both",
        });
        effect.pause();
        player.effects[j] = effect;
      }
      if (!player.active) effect.currentTime = 1000;
    });
  }
  resetScore();
  function showBeat(index, elapsed, interval) {
    for (const player of players) {
      let localIndex = index;
      let localTime = elapsed;
      let localInterval = interval;
      if (index >= openingBeats.length) {
        localTime -= phaseOffsets[player.i];
        if (localTime < 0) {
          // Finish the current morph until this component's next onset.
          localIndex--;
          localInterval = openingIntervals[localIndex] ?? minimumInterval;
          localTime =
            index === openingBeats.length
              ? localInterval
              : localTime + localInterval;
        }
      }
      if (player.index !== localIndex) selectPose(player, localIndex);
      if (localIndex < 0 || !player.active) continue;
      const duration = Math.min(310, Math.round(localInterval * 0.9));
      const sample = 1000 * Math.min(1, localTime / duration);
      for (const effect of player.effects) effect.currentTime = sample;
    }
  }
  const camera = $(".camera");
  const tiles = stages
    .filter(([s]) => s !== ".pills")
    .map(([s, t]) => [$(s), t]);
  const clamp = (x) => Math.max(0, Math.min(1, x));
  return function draw(t, diameter) {
    for (const animation of timeline)
      animation.currentTime = Math.min(t, DURATION);
    for (const [el, start] of tiles)
      el.style.setProperty(
        "--sweep",
        -140 + 280 * clamp((t - start) / 420) + "%",
      );
    const progress = clamp(t / LOCK_AT),
      ease = 1 - (1 - progress) ** 2.1;
    const zoom = diameter * 0.00254 * Math.pow(0.00083 / 0.00254, ease);
    camera.style.transform = "scale(" + zoom + ") translate(-480px,-349px)";
    camera.style.visibility = "visible";
    const locked = t - LOCK_AT;
    if (locked < 0) showBeat(-1, 0, openingIntervals[0]);
    else showBeat(...beatAt(locked));
  };
}
