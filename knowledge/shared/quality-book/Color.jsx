import {
  ColorField,
  Label as FieldLabel,
  Input as ColorInput,
  parseColor as readColor,
} from "react-aria-components";
import {
  ColorSwatchPicker,
  ColorSwatchPickerItem,
  ColorSwatch,
} from "react-aria-components";
import {
  ColorSlider,
  ColorThumb,
  SliderTrack,
  Label,
  parseColor,
} from "react-aria-components";
import React, { useLayoutEffect, useRef, useState } from "react";
import "./color.css";

function channels(color) {
  return color.match(/[\d.]+/g).map(Number);
}

function luminance(rgb) {
  const [r, g, b] = rgb.map((component) => {
    const value = component / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function useContrast(element, changes, adaptive = false) {
  const [ratio, setRatio] = useState(null);
  useLayoutEffect(() => {
    const sample = element.current;
    const style = getComputedStyle(sample);
    const [r, g, b, alpha = 1] = channels(style.backgroundColor);
    const [behindR, behindG, behindB] = channels(
      getComputedStyle(sample.parentElement).backgroundColor,
    );
    const bg = luminance(
      [r, g, b].map(
        (channel, i) =>
          alpha * channel + (1 - alpha) * [behindR, behindG, behindB][i],
      ),
    );
    const whiteRatio = 1.05 / (bg + 0.05);
    const blackRatio = (bg + 0.05) / 0.05;
    if (adaptive)
      sample.style.color = whiteRatio > blackRatio ? "#fff" : "#000";
    const fg = adaptive
      ? whiteRatio > blackRatio
        ? 1
        : 0
      : luminance(channels(style.color));
    setRatio((Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05));
  }, changes);
  return ratio;
}

function Slider({ name, value, setValue, min = 0, max = 100 }) {
  return (
    <label className="q-color-slider">
      {name} · {value}
      <input
        aria-label={name}
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(event) => setValue(Number(event.target.value))}
      />
    </label>
  );
}

function Select({ name, value, setValue, options }) {
  return (
    <label className="q-color-choice">
      {name}
      <select value={value} onChange={(event) => setValue(event.target.value)}>
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </label>
  );
}

function Surface({ title, children, style, panelRef }) {
  return (
    <div className="q-color-surface" style={style} ref={panelRef}>
      <strong>{title}</strong>
      {children}
    </div>
  );
}

export function TintedSupportingText({ avoid }) {
  const [surface, setSurface] = useState("冷青");
  const colors = {
    冷青: ["#d8eee9", "#205a55"],
    暖沙: ["#f6e6c8", "#67461a"],
    花灰: ["#f4e6f1", "#673956"],
  };
  const [background, foreground] = colors[surface];
  return (
    <>
      <Select
        name="面板底色"
        value={surface}
        setValue={setSurface}
        options={Object.keys(colors)}
      />
      <Surface
        title="颜色打样已保存"
        style={{ backgroundColor: background, color: "#1e2824" }}
      >
        <small data-tone style={{ color: avoid ? "#70808c" : foreground }}>
          色票 04 · 下次打开使用当前档
        </small>
      </Surface>
      <output>
        {avoid ? "辅助文字共用固定冷灰" : "辅助文字随浅底切换对应的深色"}
      </output>
    </>
  );
}

export function ColorCoordinates({ avoid }) {
  const [hue, setHue] = useState(157);
  const [saturation, setSaturation] = useState(45);
  const [lightness, setLightness] = useState(50);
  const [channel, setChannel] = useState("色相");
  const axes = {
    色相: [hue, setHue, 360],
    饱和度: [saturation, setSaturation, 100],
    明度: [lightness, setLightness, 100],
  };
  const [value, setValue, max] = axes[channel];
  const paint = avoid
    ? `rgb(${Math.round((hue / 360) * 255)}, ${Math.round((saturation / 100) * 255)}, ${Math.round((lightness / 100) * 255)})`
    : `hsl(${hue} ${saturation}% ${lightness}%)`;
  return (
    <>
      <Select
        name="单轴调整"
        value={channel}
        setValue={setChannel}
        options={Object.keys(axes)}
      />
      <ColorSlider
        colorSpace="hsl"
        channel={
          { 色相: "hue", 饱和度: "saturation", 明度: "lightness" }[channel]
        }
        value={parseColor(
          "hsl(" + hue + ", " + saturation + "%, " + lightness + "%)",
        )}
        onChange={(c) =>
          setValue(
            c.getChannelValue(
              { 色相: "hue", 饱和度: "saturation", 明度: "lightness" }[channel],
            ),
          )
        }
      >
        <Label>{channel}</Label>
        <SliderTrack
          style={({ defaultStyle }) => ({
            ...defaultStyle,
            height: 20,
            width: "100%",
            position: "relative",
          })}
        >
          <ColorThumb
            style={{ width: 16, height: 20, border: "2px solid #333" }}
          />
        </SliderTrack>
      </ColorSlider>
      <div className="q-color-paint" style={{ backgroundColor: paint }} />
      <output>{paint}</output>
    </>
  );
}

export function RoleAnchors({ avoid }) {
  const [focus, setFocus] = useState("正文");
  const [required, setRequired] = useState(130);
  const roleColor = {
    正文: [avoid ? 130 : required, 27],
    表面: [avoid ? 130 : required, 94],
    边界: [avoid ? 130 : required, 64],
  };
  const paint = Object.fromEntries(
    Object.entries(roleColor).map(([role, [hue, lightness]]) => [
      role,
      `hsl(${hue} 38% ${lightness}%)`,
    ]),
  );
  return (
    <>
      <Select
        name="高亮参照角色"
        value={focus}
        setValue={setFocus}
        options={Object.keys(roleColor)}
      />
      <ColorSwatchPicker
        aria-label="产品要求的主色相"
        value={parseColor("hsl(" + required + ", 38%, 45%)")}
        onChange={(c) =>
          setRequired(Math.round(c.toFormat("hsl").getChannelValue("hue")))
        }
      >
        {[130, 20, 250].map((h) => (
          <ColorSwatchPickerItem
            key={h}
            color={parseColor("hsl(" + h + ", 38%, 45%)")}
          >
            <ColorSwatch
              style={({ color }) => ({
                display: "inline-block",
                background: color.toString(),
                width: 30,
                height: 30,
              })}
            />
          </ColorSwatchPickerItem>
        ))}
      </ColorSwatchPicker>
      <Surface
        title="审批页元信息"
        style={{
          color: paint.正文,
          backgroundColor: paint.表面,
          borderColor: paint.边界,
        }}
      >
        <small>版本 03 · 编辑于周四</small>
      </Surface>
      <output data-color-role={focus}>
        {focus}参照 · {paint[focus]}
        {avoid ? " · 固定整条预设色阶" : " · 跟随当前产品色相"}
      </output>
    </>
  );
}

export function TextContrast({ avoid }) {
  const panel = useRef(null);
  const [lightness, setLightness] = useState(88);
  const [theme, setTheme] = useState("覆在白纸上");
  const ratio = useContrast(panel, [lightness, theme, avoid], !avoid);
  return (
    <>
      <Select
        name="实际底板"
        value={theme}
        setValue={setTheme}
        options={["覆在白纸上", "覆在墨绿面板上"]}
      />
      <ColorField
        aria-label="底色灰度"
        value={readColor("hsl(0, 0%, " + lightness + "%)")}
        onChange={(c) =>
          c &&
          setLightness(
            Math.round(c.toFormat("hsl").getChannelValue("lightness")),
          )
        }
      >
        <FieldLabel>底色取样（采用明度）</FieldLabel>
        <ColorInput />
      </ColorField>
      <div
        className="q-color-host"
        style={{ backgroundColor: theme === "覆在白纸上" ? "#fff" : "#18332e" }}
      >
        <Surface
          panelRef={panel}
          title="请核对付印日期"
          style={{
            color: avoid ? "#747474" : undefined,
            backgroundColor: `hsl(160 12% ${lightness}% / .72)`,
          }}
        >
          <small>16px 正常字重 · 实际背景包含半透明面板</small>
        </Surface>
      </div>
      <output aria-live="polite">
        {ratio == null
          ? "测量中"
          : `${ratio.toFixed(2)}:1 · ${ratio >= 4.5 ? "达到" : "低于"}演示的 4.5:1 检查线`}
      </output>
    </>
  );
}

export function ContrastCriteria({ avoid }) {
  const panel = useRef(null);
  const [role, setRole] = useState("正文 16px / 400");
  const [lightness, setLightness] = useState(49);
  const large = role.startsWith("大标题");
  const heavy = role.startsWith("粗体");
  const threshold = avoid || large || heavy ? 3 : 4.5;
  const ratio = useContrast(panel, [role, lightness, avoid]);
  return (
    <>
      <Select
        name="实际渲染字样"
        value={role}
        setValue={setRole}
        options={[
          "正文 16px / 400",
          "大标题 24px / 400",
          "粗体标题 19px / 700",
        ]}
      />
      <Slider name="文字灰阶明度" value={lightness} setValue={setLightness} />
      <div className="q-color-host" style={{ backgroundColor: "#fff" }}>
        <Surface
          panelRef={panel}
          title="今晚停止收件"
          style={{
            color: `hsl(0 0% ${lightness}%)`,
            backgroundColor: "#fff",
            fontSize: large ? 24 : heavy ? 19 : 16,
            fontWeight: heavy ? 700 : 400,
          }}
        />
      </div>
      <output data-threshold={threshold}>
        {ratio == null
          ? "测量中"
          : `实测 ${ratio.toFixed(2)}:1 · 阈值 ${threshold}:1 · ${ratio >= threshold ? "通过" : "未通过"}`}
      </output>
    </>
  );
}

const inks = {
  中性: { soft: "#e8eeea", line: "#8a9c90", ink: "#25392e" },
  品牌: { soft: "#deeee3", line: "#599674", ink: "#174730" },
  警示: { soft: "#fae8df", line: "#c8866a", ink: "#702c1c" },
};

export function SemanticFamilies({ avoid }) {
  const [role, setRole] = useState("警示");
  const content = {
    中性: "副本已保存",
    品牌: "准备发布校样",
    警示: "需补装订方向",
  };
  const palette = avoid ? inks.品牌 : inks[role];
  return (
    <>
      <Select
        name="当前工作状态"
        value={role}
        setValue={setRole}
        options={Object.keys(inks)}
      />
      <Surface
        title={content[role]}
        style={{
          backgroundColor: palette.soft,
          borderColor: palette.line,
          color: palette.ink,
        }}
      >
        <small>{role}状态</small>
      </Surface>
      <output>
        {avoid ? "所有状态取自品牌色组" : `角色映射到${role}色组`}
      </output>
    </>
  );
}

const themes = {
  日光: {
    neutral: ["#edf0e8", "#50614e"],
    brand: ["#dcecde", "#234e33"],
    neutralDark: ["#f4ede3", "#755532"],
  },
  低光: {
    neutral: ["#2a3432", "#e0e9e3"],
    brand: ["#284936", "#cfeddb"],
    neutralDark: ["#36404b", "#d8e6f1"],
  },
};

export function NeutralAndBrand({ avoid }) {
  const [theme, setTheme] = useState("日光");
  const { neutral, brand, neutralDark } = themes[theme];
  const [bg, fg] = avoid ? neutralDark : neutral;
  return (
    <>
      <Select
        name="照明主题"
        value={theme}
        setValue={setTheme}
        options={Object.keys(themes)}
      />
      <div className="q-color-grid">
        <Surface
          title="中性 · 文档区"
          style={{ backgroundColor: neutral[0], color: neutral[1] }}
        />
        <Surface
          title="中性 · 附件区"
          style={{ backgroundColor: bg, color: fg }}
        />
        <Surface
          title="品牌 · 提交"
          style={{ backgroundColor: brand[0], color: brand[1] }}
        />
      </div>
      <output>
        {theme} · 两个中性区域
        {avoid ? "来自不同的温度基调" : "使用同一温度基调"}
      </output>
    </>
  );
}

export function SemanticTokenScale({ avoid }) {
  const [state, setState] = useState("默认");
  const role = { 默认: "品牌", 待确认: "中性", 送印失败: "警示" }[state];
  const tone = inks[avoid ? "品牌" : role];
  return (
    <>
      <Select
        name="送印组件状态"
        value={state}
        setValue={setState}
        options={["默认", "待确认", "送印失败"]}
      />
      <Surface
        title={state === "默认" ? "提交送印" : state}
        style={{
          backgroundColor: tone.soft,
          color: tone.ink,
          borderColor: tone.line,
        }}
      >
        <small>
          {state === "送印失败" ? "保留草稿，请检查纸张库存" : "装订：骑马钉"}
        </small>
      </Surface>
      <dl className="q-color-tokens">
        {Object.entries(tone).map(([token, value]) => (
          <React.Fragment key={token}>
            <dt>{token}</dt>
            <dd>
              <i style={{ backgroundColor: value }} />
              {value}
            </dd>
          </React.Fragment>
        ))}
      </dl>
    </>
  );
}
