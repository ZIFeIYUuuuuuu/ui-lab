import { draft } from "./composition.mjs";
export function editorial(t, i) {
  const k = i % 4;
  const { v, add } = draft(
    t,
    ["图片在左", "居中画册", "深色底片", "文字侧栏"][k],
    [
      "交换图与文的阅读次序，保留原有图片打开方式。",
      "图片下方接续人物介绍，单列阅读。",
      "深底观看，减少照片外的光亮区域。",
      "收窄文字列，把更多宽度交给图像。",
    ][k],
    ["gallery/shared-element-lightbox"],
    ["principle/calibrate-design-language", "principle/book-contrast"],
  );
  add(
    "main",
    "display:grid;align-items:center;grid-template-columns:minmax(0,1fr);gap:30px;min-height:0;padding-block:clamp(24px,5vh,60px)",
  );
  add("article", "min-width:0;overflow-wrap:anywhere");
  add(
    "figure",
    "min-width:0;width:100%;margin:0;justify-self:center;max-width:min(100%,510px)",
  );
  add(
    "title",
    "font-size:clamp(58px,7vw,110px);letter-spacing:-.052em;line-height:.93",
  );
  if (k === 1) {
    add(
      "main",
      "max-width:780px;justify-items:center;padding-top:32px;gap:32px",
    );
    add("article", "grid-row:2;text-align:center");
    add("bodyText", "margin-inline:auto");
    add("title", "font-size:clamp(44px,6vw,74px)");
    add("title", "line-height:.96");
    add("figure", "max-width:600px;grid-row:1");
    add("image", "max-height:48svh;object-position:center 24%");
  } else {
    add(
      "main",
      "min-height:calc(100svh - 84px);grid-template-columns:" +
        (k === 0
          ? "minmax(0,1.05fr) minmax(0,.95fr)"
          : k === 3
            ? "minmax(0,.65fr) minmax(0,1.35fr)"
            : "repeat(2,minmax(0,1fr))") +
        ";gap:clamp(30px,6vw,110px)",
      "",
      "wide",
    );
    if (k === 0) {
      add("figure", "grid-column:1;grid-row:1;justify-self:start", "", "wide");
      add("article", "grid-column:2;grid-row:1", "", "wide");
      add(
        "figure",
        "max-width:580px;transform:rotate(-1.4deg);padding:14px 14px 8px;background:#fff;box-shadow:0 16px 42px -24px #3e2c1a70;border:1px solid #edeae4",
        "",
        "wide",
      );
    }
    if (k === 2) {
      add("page", "background:#18211f;color:#f5f0df");
      add("header", "border-color:#f0e8d242;color:#f5f0df");
      add("title", "font-size:clamp(70px,9vw,154px)");
      add("title", "color:#bba588", " span");
      add("bodyText", "color:#d5cfbc");
      add(
        "photo",
        "background:#232d29;box-shadow:0 12px 42px #01060355;color:#fff",
      );
      add("captionText", "color:#f9ecd8");
      add("credit", "color:#e0ddcf;border-color:#dfdac983");
    }
    if (k === 3) {
      add("title", "font-size:clamp(48px,5.3vw,88px)");
      add("figure", "max-width:760px");
      add("image", "max-height:66svh;object-position:center 26%");
      add(
        "article",
        "padding-inline-start:22px;border-inline-start:2px solid currentColor",
      );
    }
  }
  return v;
}
