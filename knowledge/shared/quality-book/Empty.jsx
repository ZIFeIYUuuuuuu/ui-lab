import {
  RadioGroup as AccessModes,
  Radio as AccessMode,
} from "@headlessui/react";
import React, { useId, useRef, useState } from "react";
import { useDropzone } from "react-dropzone";
import "./empty.css";

function Blank({ title, children }) {
  return (
    <div className="q-empty-blank">
      <strong>{title}</strong>
      {children}
    </div>
  );
}

function useWorkspace() {
  const [records, setRecords] = useState([]);
  const [query, setQuery] = useState("");
  return {
    records,
    query,
    setQuery,
    setRecords,
    visible: records.filter((entry) => entry.title.includes(query.trim())),
  };
}

function RecordList({ records, children }) {
  return (
    <ul className="q-empty-list">
      {records.map((record) => (
        <li key={record.id}>
          <span>{record.title}</span>
          {children?.(record)}
        </li>
      ))}
    </ul>
  );
}

function Lookup({ query, setQuery }) {
  return (
    <label className="q-empty-field">
      筛选校样{" "}
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
    </label>
  );
}

function CreateForm({ onCreate, name = "添加校样", focusName = false }) {
  const [title, setTitle] = useState("");
  return (
    <form
      className="q-empty-form"
      onSubmit={(event) => {
        event.preventDefault();
        const trimmed = title.trim();
        if (!trimmed) return;
        onCreate(trimmed);
        setTitle("");
      }}
    >
      <label className="q-empty-field">
        校样名称{" "}
        <input
          autoFocus={focusName}
          required
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
      </label>
      <button type="submit">{name}</button>
    </form>
  );
}

export function TaskFirst({ avoid }) {
  const [location, setLocation] = useState(avoid ? "概览" : "预约");
  const [requested, setRequested] = useState([]);
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  return (
    <>
      {avoid && (
        <div className="q-empty-buttons">
          {["概览", "团队", "预约"].map((area) => (
            <button
              type="button"
              key={area}
              aria-pressed={location === area}
              onClick={() => setLocation(area)}
            >
              {area}
            </button>
          ))}
        </div>
      )}
      {location === "概览" && (
        <Blank title="印刷工作台">
          <p>可以查看预约与工作进展。</p>
        </Blank>
      )}
      {location === "团队" && (
        <Blank title="校对团队">
          <p>待提交的预约会分到下一位同事。</p>
        </Blank>
      )}
      {location === "预约" && (
        <form
          className="q-empty-form"
          onSubmit={(event) => {
            event.preventDefault();
            if (name.trim() && date) {
              setRequested((items) => [
                ...items,
                { id: crypto.randomUUID(), title: name.trim() + " · " + date },
              ]);
              setName("");
            }
          }}
        >
          <label className="q-empty-field">
            预约对象{" "}
            <input
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </label>
          <label className="q-empty-field">
            预约日期{" "}
            <input
              required
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
            />
          </label>
          <button>安排校对</button>
        </form>
      )}
      {!!requested.length && <RecordList records={requested} />}
    </>
  );
}

export function FirstSubmission({ avoid }) {
  const [open, setOpen] = useState(false);
  const [records, setRecords] = useState([]);

  return (
    <>
      {!records.length && (
        <Blank title={avoid ? "暂无校样" : "准备好第一份校样了吗"}>
          {!avoid && <p>先添加名称，提交后就能开始校对。</p>}
          {!avoid && !open && (
            <button type="button" onClick={() => setOpen(true)}>
              创建第一份校样
            </button>
          )}
        </Blank>
      )}
      {avoid && !open && (
        <button type="button" onClick={() => setOpen(true)}>
          管理列表
        </button>
      )}
      {open && (
        <CreateForm
          focusName
          onCreate={(title) => {
            setRecords((items) => [
              ...items,
              { id: crypto.randomUUID(), title },
            ]);
            setOpen(false);
          }}
        />
      )}
      {!!records.length && (
        <>
          <p role="status">已建立校样。</p>
          <RecordList records={records} />
        </>
      )}
    </>
  );
}

export function EmptyIntent({ avoid }) {
  const { records, query, setQuery, setRecords, visible } = useWorkspace();
  const [showForm, setShowForm] = useState(false);
  return (
    <>
      {(records.length > 0 || avoid) && (
        <Lookup query={query} setQuery={setQuery} />
      )}
      {!visible.length && (
        <Blank
          title={
            avoid
              ? "无可用结果"
              : records.length
                ? "没有符合筛选的校样"
                : "还没有开始校样任务"
          }
        >
          {avoid ? (
            <button type="button" onClick={() => setShowForm(true)}>
              新建校样
            </button>
          ) : records.length ? (
            <button type="button" onClick={() => setQuery("")}>
              清除筛选
            </button>
          ) : (
            <button type="button" onClick={() => setShowForm(true)}>
              登记第一份校样
            </button>
          )}
        </Blank>
      )}
      {showForm && (
        <CreateForm
          onCreate={(title) => {
            setRecords((prev) => [...prev, { id: crypto.randomUUID(), title }]);
            setShowForm(false);
          }}
        />
      )}
      {!!visible.length && <RecordList records={visible} />}
    </>
  );
}

async function loadRecords(file) {
  const decoded = JSON.parse(await file.text());
  if (!Array.isArray(decoded) || !decoded.length)
    throw new Error("需要一份非空条目列表");
  const titles = decoded.map((entry) =>
    typeof entry === "string"
      ? entry.trim()
      : typeof entry?.name === "string"
        ? entry.name.trim()
        : "",
  );
  if (titles.some((title) => !title)) throw new Error("每项需要实际名称");
  return titles.map((title) => ({ id: crypto.randomUUID(), title }));
}

function useImport(setRecords) {
  const [notice, setNotice] = useState({ state: "idle" });
  const revision = useRef(0);
  function importFile(event) {
    const file = event.target.files[0];
    event.target.value = "";
    return readFile(file);
  }
  async function readFile(file) {
    if (!file) return;
    const request = ++revision.current;
    setNotice({ state: "reading" });
    try {
      const records = await loadRecords(file);
      if (request !== revision.current) return;
      setRecords((previous) => [...previous, ...records]);
      setNotice({ state: "success", total: records.length });
    } catch {
      if (request === revision.current)
        setNotice({ state: "failed", name: file.name });
    }
  }
  function dismiss() {
    revision.current++;
    setNotice({ state: "idle" });
  }
  return { notice, importFile, readFile, dismiss };
}

export function EmptyStateReview({ avoid }) {
  const { records, setRecords, query, setQuery, visible } = useWorkspace();
  const [readOnly, setReadOnly] = useState(false);
  const [entry, setEntry] = useState(false);
  const inputId = useId();
  const { notice, readFile, dismiss } = useImport(setRecords);
  const drop = useDropzone({
    multiple: false,
    disabled: readOnly,
    onDrop: (files) => readFile(files[0]),
  });
  const state = readOnly
    ? "readonly"
    : notice.state === "failed"
      ? "failed"
      : !records.length
        ? "first"
        : !visible.length
          ? "filtered"
          : "results";
  const labels = {
    readonly: "只有查看权限",
    failed: "文件导入失败",
    first: "还没有校样",
    filtered: "未找到匹配的校样",
  };
  return (
    <>
      <AccessModes
        aria-label="访问权限"
        value={readOnly ? "只读" : "编辑"}
        onChange={(v) => {
          setReadOnly(v === "只读");
          setEntry(false);
          dismiss();
        }}
      >
        {["编辑", "只读"].map((s) => (
          <AccessMode key={s} value={s}>
            {({ checked }) => (checked ? "● " : "○ ") + s}
          </AccessMode>
        ))}
      </AccessModes>
      {records.length > 0 && <Lookup query={query} setQuery={setQuery} />}
      {state !== "results" && (
        <Blank title={avoid ? "暂无内容" : labels[state]}>
          {state === "failed" && !avoid && (
            <p role="alert">{notice.name} 无法解析，已有校样已保留。</p>
          )}
          {state === "readonly" && !avoid && (
            <p>请联系有编辑权限的同事添加校样。</p>
          )}
          {state === "filtered" && !avoid && (
            <button type="button" onClick={() => setQuery("")}>
              清除筛选
            </button>
          )}
          {!readOnly && (avoid || state === "first" || state === "failed") && (
            <button type="button" onClick={() => setEntry((value) => !value)}>
              {avoid ? "返回操作" : "选择导入文件"}
            </button>
          )}
        </Blank>
      )}
      {entry && (
        <div
          {...drop.getRootProps({
            className: "q-empty-field",
            role: "button",
            "aria-label": "拖入或选择校样 JSON",
          })}
        >
          拖入或选择校样名称 JSON
          <input
            {...drop.getInputProps({
              id: inputId,
              "aria-label": "校样名称 JSON",
            })}
          />
        </div>
      )}
      {notice.state === "reading" && <p role="status">正在读取实际文件</p>}
      {notice.state === "success" && (
        <p role="status">已导入 {notice.total} 条</p>
      )}
      {!!visible.length && <RecordList records={visible} />}
    </>
  );
}

export function EmptyStateRecipe({ avoid }) {
  const { records, setRecords, query, setQuery, visible } = useWorkspace();
  const [mode, setMode] = useState(null);
  const { notice, importFile, dismiss } = useImport(setRecords);
  return (
    <>
      {(!records.length || avoid) && (
        <Blank title={avoid ? "暂无工作项" : "创建或带入第一批校样"}>
          {!avoid && (
            <p>
              添加一份校样，或从已有名称列表开始。先保留第一步，校对和管理工具在有内容后出现。
            </p>
          )}
          <div className="q-empty-buttons">
            <button
              type="button"
              onClick={() => {
                setMode("create");
                dismiss();
              }}
            >
              新建
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("import");
                dismiss();
              }}
            >
              导入
            </button>
          </div>
        </Blank>
      )}
      {mode === "create" && (
        <CreateForm
          onCreate={(title) => {
            setRecords((previous) => [
              ...previous,
              { id: crypto.randomUUID(), title },
            ]);
            setMode(null);
          }}
        />
      )}
      {mode === "import" && (
        <label className="q-empty-field">
          本地名称文件
          <input type="file" accept=".json" onChange={importFile} />
        </label>
      )}
      {mode && (
        <button
          type="button"
          onClick={() => {
            setMode(null);
            dismiss();
          }}
        >
          取消当前操作
        </button>
      )}
      {notice.state === "failed" && (
        <p role="alert">没有添加新校样。请选取包含名称的 JSON 列表。</p>
      )}
      {notice.state === "success" && (
        <p role="status">已导入 {notice.total} 条</p>
      )}
      {(records.length > 0 || avoid) && (
        <div className="q-empty-management">
          <Lookup query={query} setQuery={setQuery} />
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setMode(null);
              dismiss();
            }}
          >
            返回完整列表
          </button>
        </div>
      )}
      {!!visible.length && (
        <RecordList records={visible}>
          {(record) => (
            <button
              type="button"
              onClick={() =>
                setRecords((previous) =>
                  previous.filter((item) => item.id !== record.id),
                )
              }
            >
              移除<span className="q-empty-sr"> {record.title}</span>
            </button>
          )}
        </RecordList>
      )}
    </>
  );
}
