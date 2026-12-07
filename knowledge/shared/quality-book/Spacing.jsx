import { useForm } from "@mantine/form";
import { Group as Panels, Panel, Separator } from "react-resizable-panels";
import { SearchField, Label, Input, Button } from "react-aria-components";
import {
  NumberField as ScaleNumber,
  Group as ScaleGroup,
  Button as ScaleButton,
  Input as ScaleInput,
  Label as ScaleLabel,
} from "react-aria-components";
import React, { useId, useLayoutEffect, useRef, useState } from "react";
import "./spacing.css";

const jobs = [
  ["01", "封面色样", "明早送印"],
  ["02", "正文排版", "需要复审"],
  ["03", "书脊压纹", "可交付"],
];

export function SpaciousStart({ avoid }) {
  const [compact, setCompact] = useState(false);
  const [selected, setSelected] = useState(null);
  const pads = avoid ? [6, 4] : [18, 10];
  const pad = pads[Number(compact)];
  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={compact}
          onChange={(e) => setCompact(e.target.checked)}
        />
        缩紧工单
      </label>
      <div className="qspace-jobs" style={{ gap: compact ? 4 : 10 }}>
        {jobs.map(([number, title, status]) => (
          <button
            type="button"
            key={number}
            onClick={() => setSelected(number)}
            aria-pressed={selected === number}
            style={{ padding: pad }}
          >
            <strong>{title}</strong>
            <span>{status}</span>
          </button>
        ))}
      </div>
      <output>
        单条工单内距 {pad}px · {selected ? `当前 ${selected}` : "尚未选中工单"}
      </output>
    </>
  );
}

export function SpacingTokens({ avoid }) {
  const [size, setSize] = useState("medium");
  const scale = avoid
    ? { small: [7, 12, 19], medium: [13, 19, 11], large: [10, 26, 16] }
    : { small: [4, 8, 12], medium: [8, 12, 16], large: [12, 16, 24] };
  const [inside, cluster, outside] = scale[size];
  return (
    <>
      <ScaleNumber
        minValue={1}
        maxValue={3}
        value={["small", "medium", "large"].indexOf(size) + 1}
        onChange={(n) => {
          if (n >= 1 && n <= 3) setSize(["small", "medium", "large"][n - 1]);
        }}
      >
        <ScaleLabel>工单密度</ScaleLabel>
        <ScaleGroup>
          <ScaleButton slot="decrement">−</ScaleButton>
          <ScaleInput />
          <ScaleButton slot="increment">＋</ScaleButton>
        </ScaleGroup>
      </ScaleNumber>
      <div
        className="fn-paper qspace-form"
        style={{ padding: outside, gap: cluster }}
      >
        <section style={{ display: "grid", gap: inside }}>
          <strong>交付校样</strong>
          <span>内页与封面分别命名</span>
        </section>
        <section style={{ display: "grid", gap: inside }}>
          <strong>送印工坊</strong>
          <span>核对邮编和交付联系人</span>
        </section>
      </div>
      <output>
        组内 {inside}px · 组间 {cluster}px · 内边距 {outside}px
      </output>
    </>
  );
}

export function GroupProximity({ avoid }) {
  const [selected, setSelected] = useState("封皮");
  return (
    <>
      <label>
        当前检查{" "}
        <select value={selected} onChange={(e) => setSelected(e.target.value)}>
          <option>封皮</option>
          <option>正文</option>
        </select>
      </label>
      <dl className="fn-paper qspace-facts" style={{ rowGap: avoid ? 7 : 18 }}>
        {[
          ["封皮", "220g 亚粉"],
          ["正文", "120g 纯质"],
          ["环衬", "140g 纹纸"],
        ].map(([label, value]) => (
          <div
            key={label}
            data-selected={selected === label}
            style={{ gap: avoid ? 12 : 3 }}
          >
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <output>正在确认 · {selected}</output>
    </>
  );
}

export function GroupedSettings({ avoid }) {
  const [alerts, setAlerts] = useState(false);
  const [format, setFormat] = useState("PDF");
  return (
    <div className="fn-paper">
      <fieldset
        className="qspace-fieldset"
        style={{ paddingBlockEnd: avoid ? 6 : 16 }}
      >
        <legend>通知偏好</legend>
        <label>
          <input
            type="checkbox"
            checked={alerts}
            onChange={(e) => setAlerts(e.target.checked)}
          />
          校样可读后提醒
        </label>
        <p>只对当前排版项目生效。</p>
      </fieldset>
      <fieldset
        className="qspace-fieldset"
        style={{ paddingBlockStart: avoid ? 0 : 8 }}
      >
        <legend>交付格式</legend>
        <label>
          导出{" "}
          <select value={format} onChange={(e) => setFormat(e.target.value)}>
            <option>PDF</option>
            <option>SVG</option>
          </select>
        </label>
        <p>下一次导出使用此格式。</p>
      </fieldset>
      <output>
        已选择 {format} · {alerts ? "开启提醒" : "不提醒"}
      </output>
    </div>
  );
}

export function GroupSpacingInspection({ avoid }) {
  const ref = useRef(null);
  const [sample, setSample] = useState(null);
  function inspect() {
    const [previous, next] = ref.current.children;
    const tag = previous.children[0].getBoundingClientRect();
    const field = previous.children[1].getBoundingClientRect();
    const second = next.getBoundingClientRect();
    const fieldEnd = previous.getBoundingClientRect().bottom;
    const within = Math.round(field.top - tag.bottom),
      between = Math.round(second.top - fieldEnd);
    setSample({ within, between });
  }
  return (
    <>
      <button type="button" onClick={inspect}>
        测量分组间距
      </button>
      <div
        className="fn-paper qspace-form"
        ref={ref}
        style={{ gap: avoid ? 3 : 19 }}
      >
        <label style={{ gap: avoid ? 12 : 4 }}>
          <span>印件名称</span>
          <input type="text" defaultValue="冬季珍藏版" />
        </label>
        <label style={{ gap: avoid ? 12 : 4 }}>
          <span>纸张规格</span>
          <input type="text" defaultValue="A5" />
        </label>
      </div>
      <output>
        {sample
          ? `关联 ${sample.within}px · 组间 ${sample.between}px · ${sample.within < sample.between ? "组间更明显" : "需要检查标注归属"}`
          : "等待测量实际元素位置"}
      </output>
    </>
  );
}

export function FormSpacingRecipe({ avoid }) {
  const base = useId();
  const form = useForm({
    mode: "controlled",
    initialValues: { email: "", recipient: "" },
  });
  const { email, recipient } = form.values;
  const setEmail = (value) => form.setFieldValue("email", value);
  const setRecipient = (value) => form.setFieldValue("recipient", value);
  const [status, setStatus] = useState("");
  const [attempted, setAttempted] = useState(false);
  const invalidEmail = attempted && !/^\S+@\S+\.\S+$/.test(email.trim());
  const invalidName = attempted && !recipient.trim();

  function submit(event) {
    event.preventDefault();
    setAttempted(true);
    if (/^\S+@\S+\.\S+$/.test(email.trim()) && recipient.trim())
      setStatus("收件人信息已保存。");
    else setStatus("请检查未填或错误的字段。");
  }

  return (
    <form
      className="fn-paper qspace-form qspace-shipping"
      data-dense={avoid}
      noValidate
      onSubmit={submit}
    >
      <div>
        <label htmlFor={base + "-name"}>收件人</label>
        <input
          id={base + "-name"}
          value={recipient}
          onChange={(e) => setRecipient(e.target.value)}
          aria-invalid={invalidName}
          aria-describedby={invalidName ? base + "-name-error" : undefined}
        />
        {invalidName && (
          <small id={base + "-name-error"}>请填写联系人姓名。</small>
        )}
      </div>
      <div>
        <label htmlFor={base + "-email"}>交付邮箱</label>
        <input
          id={base + "-email"}
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={invalidEmail}
          aria-describedby={base + "-hint"}
        />
        <small id={base + "-hint"}>
          {invalidEmail ? "请输入完整的电子邮箱。" : "此地址接收校样链接。"}
        </small>
      </div>
      <button type="submit">保存交付信息</button>
      <output role="status">{status}</output>
    </form>
  );
}

function Width({ width, setWidth }) {
  return (
    <label>
      容器 {width}px{" "}
      <input
        aria-label="容器宽度"
        type="range"
        min="180"
        max="660"
        value={width}
        onChange={(e) => setWidth(+e.target.value)}
      />
    </label>
  );
}

export function ContentWidth({ avoid }) {
  const [width, setWidth] = useState(510);
  const [query, setQuery] = useState("");
  return (
    <>
      <Width width={width} setWidth={setWidth} />
      <div className="qspace-stage" style={{ width }}>
        <div className="fn-paper">
          <h3>工单检索</h3>
          <SearchField
            value={query}
            onChange={setQuery}
            style={{ width: avoid ? "100%" : "min(100%,20ch)" }}
          >
            <Label>工单编号</Label>
            <Input style={{ width: "100%" }} />
            <Button>清除编号</Button>
          </SearchField>
          <output>
            {query
              ? jobs
                  .filter((x) => x[0].includes(query))
                  .map((x) => x[1])
                  .join("、") || "暂无匹配"
              : "请输入编号 01–03"}
          </output>
        </div>
      </div>
    </>
  );
}

export function ColumnModes({ avoid }) {
  const [width, setWidth] = useState(440);
  const [tab, setTab] = useState("校样说明");
  return (
    <>
      <Panels orientation="horizontal" style={{ height: 56 }}>
        <Panel
          defaultSize="65%"
          onResize={(size) => setWidth(Math.max(1, Math.round(size.inPixels)))}
        >
          工作区宽度 {width}px
        </Panel>
        <Separator
          style={{ width: 12, background: "#92aa99", cursor: "col-resize" }}
        />
        <Panel>检查栏</Panel>
      </Panels>
      <div
        className="qspace-stage qspace-grid"
        data-fixed={avoid}
        style={{ width }}
      >
        <nav aria-label="印刷信息">
          {["校样说明", "交付记录"].map((name) => (
            <button
              type="button"
              key={name}
              aria-pressed={name === tab}
              onClick={() => setTab(name)}
            >
              {name}
            </button>
          ))}
        </nav>
        <div className="fn-paper">
          <h3>{tab}</h3>
          <p>
            {tab === "校样说明"
              ? "检查深色背景中的文字对比。"
              : "周二 16:40 · 交付待签名。"}
          </p>
        </div>
      </div>
    </>
  );
}

export function FluidWidthPattern({ avoid }) {
  const [width, setWidth] = useState(480);
  const [translate, setTranslate] = useState(false);
  return (
    <>
      <Width width={width} setWidth={setWidth} />
      <label>
        <input
          type="checkbox"
          checked={translate}
          onChange={(e) => setTranslate(e.target.checked)}
        />
        长翻译标签
      </label>
      <div className="qspace-stage" style={{ width }}>
        <article className="fn-paper qspace-pattern" data-rigid={avoid}>
          <small>工作台 / 印刷</small>
          <h3>{translate ? "核对最后一次送印记录和交付文件" : "印刷状态"}</h3>
          <p>校样正在等待工坊审核。</p>
        </article>
      </div>
    </>
  );
}

export function ResponsiveWidthInspection({ avoid }) {
  const [width, setWidth] = useState(355);
  const [measure, setMeasure] = useState({});
  const view = useRef(null);
  function inspect() {
    const el = view.current;
    setMeasure({
      available: el.clientWidth,
      required: el.scrollWidth,
      overflow: el.scrollWidth - el.clientWidth,
    });
  }
  useLayoutEffect(() => {
    const el = view.current;
    const observer = new ResizeObserver(inspect);
    observer.observe(el);
    inspect();
    return () => observer.disconnect();
  }, []);
  return (
    <>
      <Width width={width} setWidth={setWidth} />
      <div className="qspace-stage" ref={view} style={{ width }}>
        <div className="fn-paper qspace-width-test" data-rigid={avoid}>
          <h3>带长名称的交付信息</h3>
          <label>
            收件人 <input defaultValue="印刷工作室 · 负责人名" />
          </label>
        </div>
      </div>
      <output>
        可用 {measure.available || 0}px · 内容 {measure.required || 0}px · 溢出{" "}
        {measure.overflow || 0}px
      </output>
    </>
  );
}
