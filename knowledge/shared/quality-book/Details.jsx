import { TabGroup, TabList, Tab, TabPanels, TabPanel } from "@headlessui/react";
import React, { useId, useState } from "react";
import "./details.css";

export function DefaultControls({ avoid }) {
  const [checked, setChecked] = useState(false);
  return (
    <>
      <label className="qdetail-native">
        {avoid ? (
          <>
            <button
              type="button"
              data-checked={checked}
              className="qdetail-chip"
              onClick={() => setChecked(!checked)}
            >
              {checked ? "☑" : "☐"}
            </button>
            检查纸张方向
          </>
        ) : (
          <>
            <input
              type="checkbox"
              checked={checked}
              onChange={(e) => setChecked(e.target.checked)}
            />
            检查纸张方向
          </>
        )}
      </label>
      <output>{checked ? "已核对方向" : "等待核对"}</output>
    </>
  );
}

export function AccentEdge({ avoid }) {
  const [active, setActive] = useState("双色");
  return (
    <>
      <div className="fn-row" role="group" aria-label="印刷色数">
        {["双色", "四色", "单色"].map((label) => (
          <button
            type="button"
            key={label}
            aria-pressed={active === label}
            onClick={() => setActive(label)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="qdetail-list">
        {["双色", "四色", "单色"].map((label) => (
          <div
            key={label}
            className="qdetail-edge"
            data-accent={avoid || label === active}
          >
            {label}印刷样张
          </div>
        ))}
      </div>
      <output>{active}样张 · 当前选择</output>
    </>
  );
}

export function BackgroundTreatment({ avoid }) {
  const [dense, setDense] = useState(false);
  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={dense}
          onChange={(e) => setDense(e.target.checked)}
        />
        显示长说明
      </label>
      <div className="qdetail-texture" data-dense={avoid}>
        <h3>印刷步骤</h3>
        <p>按照纸张方向后装订。</p>
        {dense && (
          <p>
            初样先确定用纸与折页方向。随后单独测量颜色、页码和版面，直到所有条件都满足批量印刷。
          </p>
        )}
      </div>
    </>
  );
}

export function ReducedBorders({ avoid }) {
  const [show, setShow] = useState(false);
  return (
    <>
      <TabGroup selectedIndex={show ? 1 : 0} onChange={(i) => setShow(i === 1)}>
        <TabList>
          <Tab>当前稿</Tab>
          <Tab>查看历史</Tab>
        </TabList>
        <TabPanels>
          <TabPanel>待交付</TabPanel>
          <TabPanel>版本记录</TabPanel>
        </TabPanels>
      </TabGroup>
      <div className="qdetail-border-list" data-heavy={avoid}>
        <section>
          <strong>当前校样</strong>
          <p>封面与正文 · 已合并</p>
        </section>
        {show && (
          <section>
            <strong>旧稿</strong>
            <p>第一版 · 缺页</p>
            <p>第二版 · 修改字距</p>
          </section>
        )}
      </div>
    </>
  );
}

export function AccentGrouping({ avoid }) {
  const [checked, setChecked] = useState(false);
  return (
    <div className="qdetail-callout" data-multiple={avoid}>
      <small>颜色校验</small>
      <h3>{checked ? "黄色墨位通过" : "墨位校样待查"}</h3>
      <p>
        {checked
          ? "其他项目维持原有再检要求。"
          : "两个凸印版需要单独确认位置。"}
      </p>
      <button type="button" onClick={() => setChecked(!checked)}>
        {checked ? "重设检查" : "确认黄色墨位"}
      </button>
    </div>
  );
}

export function QuietSeparation({ avoid }) {
  const [density, setDensity] = useState("regular");
  return (
    <>
      <label>
        列表密度{" "}
        <select value={density} onChange={(e) => setDensity(e.target.value)}>
          <option value="regular">常规</option>
          <option value="compact">紧凑</option>
        </select>
      </label>
      <div
        className="qdetail-inventory"
        data-density={density}
        data-borders={avoid}
      >
        <section>
          <h3>本周可交付</h3>
          <span>冬季刊 · 03 号</span>
          <span>夏季刊 · 18 号</span>
        </section>
        <section>
          <h3>等待修改</h3>
          <span>印刷总览 · 02 号</span>
          <span>书签样板 · 31 号</span>
        </section>
      </div>
    </>
  );
}

const initialRows = [
  ["雾绿 A", 6.5, 340],
  ["米白 B", 16, 62],
  ["酒红 C", 12.25, 230],
];
const yuan = new Intl.NumberFormat("zh-CN", {
  style: "currency",
  currency: "CNY",
});

function Table({ avoid, order, onSort, mode }) {
  const sorted = order
    ? [...initialRows].sort(
        (a, b) => (a[order.column] - b[order.column]) * order.direction,
      )
    : initialRows;
  return (
    <div className="qdetail-table-wrap">
      <table
        className="qdetail-table"
        data-aligned={!avoid}
        data-density={mode}
      >
        <thead>
          <tr>
            <th scope="col">墨色</th>
            {[
              ["单价", 1],
              ["数量", 2],
            ].map(([name, column]) => (
              <th
                scope="col"
                key={name}
                aria-sort={
                  order?.column === column
                    ? order.direction === 1
                      ? "ascending"
                      : "descending"
                    : "none"
                }
              >
                {onSort ? (
                  <button type="button" onClick={() => onSort(column)}>
                    {name}
                  </button>
                ) : (
                  name
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map(([color, price, qty]) => (
            <tr key={color}>
              <th scope="row">{color}</th>
              <td>{yuan.format(price)}</td>
              <td>{qty}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ValueAlignment({ avoid }) {
  const [descending, setDescending] = useState(false);
  return (
    <>
      <button
        type="button"
        aria-pressed={descending}
        onClick={() => setDescending(!descending)}
      >
        数量降序
      </button>
      <Table
        avoid={avoid}
        order={{ column: 2, direction: descending ? -1 : 1 }}
      />
      <output>比较任意两行数量，先观察数字末位是否在同一列。</output>
    </>
  );
}

export function TableScanInspection({ avoid }) {
  const scope = React.useRef(null);
  const [checked, setChecked] = useState(null);
  function test() {
    const rows = [...scope.current.querySelectorAll("tbody tr")];
    const alignments = new Set(
      rows.map((r) => getComputedStyle(r.lastElementChild).textAlign),
    );
    setChecked(alignments.has("right") || alignments.has("end"));
  }
  return (
    <>
      <button type="button" onClick={test}>
        读数量列实际对齐
      </button>
      <div ref={scope}>
        <Table avoid={avoid} />
      </div>
      <output>
        {checked === null
          ? "等待读取"
          : checked
            ? "数量列使用统一尾对齐"
            : "数量列仍左对齐"}
      </output>
    </>
  );
}

export function SortableTableRecipe({ avoid }) {
  const [order, setOrder] = useState({ column: 1, direction: 1 });
  const [compact, setCompact] = useState(false);
  function sort(column) {
    setOrder((o) => ({
      column,
      direction: o.column === column ? -o.direction : 1,
    }));
  }
  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={compact}
          onChange={(e) => setCompact(e.target.checked)}
        />
        小视窗密度
      </label>
      <Table
        avoid={avoid}
        mode={compact ? "compact" : "regular"}
        onSort={sort}
        order={order}
      />
      <output>
        排序：{order.column === 1 ? "单价" : "数量"}{" "}
        {order.direction === 1 ? "升序" : "降序"}
      </output>
    </>
  );
}

export function InsetBoundaryInspection({ avoid }) {
  const [theme, setTheme] = useState(false);
  const [phase, setPhase] = useState("普通");
  const [sample, setSample] = useState(null);
  const input = React.useRef(null);
  const errorHint = useId();
  const invalid = phase === "错误";
  const disabled = phase === "禁用";

  function inspect() {
    const style = getComputedStyle(input.current);
    setSample(
      [
        style.boxShadow.includes("inset")
          ? "字段具备向内边界"
          : "字段边界没有凹入线索",
        input.current.disabled
          ? "禁用"
          : input.current.ariaInvalid === "true"
            ? "错误已标记"
            : "可编辑",
      ].join(" · "),
    );
  }

  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={theme}
          onChange={(e) => {
            setTheme(e.target.checked);
            setSample(null);
          }}
        />
        深色表面
      </label>
      <label>
        验收状态{" "}
        <select
          value={phase}
          onChange={(e) => {
            setPhase(e.target.value);
            setSample(null);
          }}
        >
          {["普通", "错误", "禁用"].map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </label>
      <div className="qdetail-inset-surface" data-theme={theme}>
        <label>
          送样编码{" "}
          <input
            className="qdetail-inset"
            data-weak={avoid}
            ref={input}
            disabled={disabled}
            aria-invalid={invalid}
            aria-describedby={invalid ? errorHint : undefined}
            defaultValue="LM-04"
          />
        </label>
        {invalid && (
          <p className="qdetail-field-error" id={errorHint}>
            送样编码格式不匹配，复核字母与数字。
          </p>
        )}
        <button type="button" onClick={inspect}>
          检查边界
        </button>
      </div>
      <output>{sample || "切换状态，或用 Tab 检查焦点边缘。"}</output>
    </>
  );
}

export function InputInsetRecipe({ avoid }) {
  const [theme, setTheme] = useState(false);
  const [locked, setLocked] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [value, setValue] = useState("");
  const hint = useId();
  return (
    <form
      className="fn-paper qdetail-inset-surface"
      data-theme={theme}
      onSubmit={(e) => {
        e.preventDefault();
        setSubmitted(true);
      }}
    >
      <label>
        <input
          type="checkbox"
          checked={locked}
          onChange={(e) => setLocked(e.target.checked)}
        />
        交付已锁定
      </label>
      <label>
        <input
          type="checkbox"
          checked={theme}
          onChange={(e) => setTheme(e.target.checked)}
        />
        暗色表面
      </label>
      <label>
        版次编码{" "}
        <input
          className="qdetail-inset"
          data-weak={avoid}
          disabled={locked}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          aria-invalid={submitted && !value.trim()}
          aria-describedby={hint}
        />
      </label>
      <button type="submit" disabled={locked}>
        核对编码
      </button>
      <output id={hint}>
        {submitted
          ? value.trim()
            ? "编码已记录"
            : "请填写版次编码"
          : "可用时输入编号"}
      </output>
    </form>
  );
}
