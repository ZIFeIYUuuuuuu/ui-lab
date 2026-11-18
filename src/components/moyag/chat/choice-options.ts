/**
 * 从 Agent 正文提取「【请选择】」候选块,渲染成可直接点击的选项按钮。
 * 纯前端/纯函数:正文仍按原样落库与喂大脑,展示层只负责把选择块换成按钮。
 *
 * 一轮里 Agent 可以同时问 1-2 个可枚举问题(system prompt 允许「每轮最多问 2-3 个」),
 * 每个问题各写一个「【请选择】」块。解析必须一段一段地分块返回,不能把后一道题的题干
 * (如「2. 想要什么画面风格?」)当成分号列表项并进上一题的候选里——那正是线上把「好几个
 * 问题」糊成「一个问题选项」的根因。
 */
export interface ChatChoiceOption {
  label: string;
  value: string;
}

/** 正文里按原顺序排布的片段:普通文字 + 各问题的可点选项块。 */
export type ParsedChoiceSegment =
  | { type: "text"; text: string }
  | { type: "choices"; choices: ChatChoiceOption[] };

export interface ParsedChoiceBlock {
  /** 首个选项块之前的正文(保留旧字段,供既有的正文/方案预览调用方使用)。 */
  body: string;
  /** 全部候选项拍平(保留旧字段,既有调用方按「一块」消费时行为不变)。 */
  choices: ChatChoiceOption[];
  /** 按正文顺序排列的段落,渲染层据此逐块渲染题干与选项。 */
  segments: ParsedChoiceSegment[];
}

// 模型口音不一:线上实测有写 【请选择】 的,也有写 〔请选择〕、**【请选择】** 的。
// 标记识别必须对这些括注变体一致,否则整段会掉进旧式兜底路径、把多道题糊成一道选项。
// 标记还可能与题干同行(如「1. 主色〔请选择〕」),所以用「行内含标记」而非「整行仅标记」来识别。
const BRACKETED_CHOICE_RE = /[【〔\[「『（(]\s*请选择\s*[】〕\]」』）)]/;
const BRACKETED_CHOICE_G_RE = /[【〔\[「『（(]\s*请选择\s*[】〕\]」』）)]/g;
const BARE_CHOICE_RE = /^\s*(?:\*\*)?\s*请选择\s*(?:\*\*)?\s*$/;
// 去标记后只剩编号/项目符号/冒号的空壳,视为没有题干。
const HEADER_LEFTOVER_RE = /^[\s\-•*·\d.、)）:：]*$/;
const CHOICE_LINE_RE = /^\s*(?:[-•*]\s+|\d{1,2}[.、)）]\s*|[A-Ha-h][.、)）]\s*)(.+?)\s*$/;
const QUOTED_CHOICE_RES = [
  /^\s*「(.+?)」\s*$/,
  /^\s*『(.+?)』\s*$/,
  /^\s*“(.+?)”\s*$/,
  /^\s*‘(.+?)’\s*$/,
  /^\s*"(.+?)"\s*$/,
  /^\s*'(.+?)'\s*$/,
];
const CHOICE_PROMPT_RE = /(请选择|选择其中|你可以选择|从以下|选(?:择|哪一种|哪个|一项))/;
const QUESTION_END_RE = /[？?]\s*$/;
const MAX_CHOICES_PER_BLOCK = 9;

function matchChoiceLine(line: string): string | null {
  const listMatch = CHOICE_LINE_RE.exec(line);
  if (listMatch?.[1]) return listMatch[1];
  for (const quoted of QUOTED_CHOICE_RES) {
    const match = quoted.exec(line);
    if (match?.[1]) return match[1];
  }
  return null;
}

function cleanOption(raw: string): string {
  return raw
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/^[「『“‘"'](.+)[」』”’"']$/, "$1")
    .replace(/[_*]/g, "")
    .trim();
}

function isQuestionText(text: string): boolean {
  return QUESTION_END_RE.test(text.trim());
}

/**
 * 判断是否候选块标记行,并返回标记之外残留的题干文字:标记与题干同一行时,题干不能丢。
 * 只认「带括号的请选择」或整行仅「请选择」,避免把旧式自由问句「请选择其中一种方式:」误升级成标记。
 */
function parseHeaderLine(line: string): { isHeader: boolean; question: string } {
  const bracketed = BRACKETED_CHOICE_RE.test(line);
  const bare = BARE_CHOICE_RE.test(line);
  if (!bracketed && !bare) return { isHeader: false, question: "" };
  const question = cleanOption(
    line.replace(BRACKETED_CHOICE_G_RE, " ").replace(BARE_CHOICE_RE, ""),
  );
  return { isHeader: true, question: HEADER_LEFTOVER_RE.test(question) ? "" : question };
}

function isHeaderLine(line: string): boolean {
  return parseHeaderLine(line).isHeader;
}

/**
 * 从一个「【请选择】」标记后收集候选:空行、下一个标记、非选项行都中止;
 * 编号行若是下一道题的题干(以「？」结尾),也不能当候选项。
 */
function collectChoices(lines: string[], start: number): { choices: ChatChoiceOption[]; end: number } {
  const choices: ChatChoiceOption[] = [];
  let i = start;
  while (i < lines.length) {
    const line = lines[i];
    if (isHeaderLine(line)) break;
    if (line.trim() === "") {
      // 空行只允许出现在选项块之前;已经开始收集候选后遇到空行即认为本块结束。
      if (choices.length) break;
      i += 1;
      continue;
    }
    const raw = matchChoiceLine(line);
    if (!raw) break;
    if (isQuestionText(raw) && choices.length >= 1) break;
    const value = cleanOption(raw);
    if (value) {
      choices.push({ label: value, value });
      if (choices.length >= MAX_CHOICES_PER_BLOCK) {
        i += 1;
        break;
      }
    }
    i += 1;
  }
  return { choices, end: i };
}

function buildResult(segments: ParsedChoiceSegment[]): ParsedChoiceBlock | null {
  const firstChoicesIndex = segments.findIndex((segment) => segment.type === "choices");
  if (firstChoicesIndex < 0) return null;
  const body = segments
    .slice(0, firstChoicesIndex)
    .filter((segment): segment is { type: "text"; text: string } => segment.type === "text")
    .map((segment) => segment.text)
    .join("\n")
    .trim();
  const choices = segments.flatMap((segment) => (segment.type === "choices" ? segment.choices : []));
  return { body, choices, segments };
}

/**
 * 旧式/未写标记的追问:问句含「请选择/选择其中一种」或以「？」结尾且紧跟至少两项,也渲染按钮。
 * 没有任何「【请选择】」标记时才走这条兜底路径。
 */
function parseLegacyChoiceOptions(lines: string[]): ParsedChoiceBlock | null {
  for (let i = 0; i < lines.length; i++) {
    const questionLine = lines[i].trim();
    if (!questionLine || isHeaderLine(questionLine)) continue;
    if (!CHOICE_PROMPT_RE.test(questionLine) && !QUESTION_END_RE.test(questionLine)) continue;

    const choices: ChatChoiceOption[] = [];
    for (let j = i + 1; j < lines.length; j++) {
      const raw = matchChoiceLine(lines[j]);
      if (!raw) continue;
      if (isQuestionText(raw) && choices.length >= 1) break;
      const value = cleanOption(raw);
      if (value) choices.push({ label: value, value });
      if (choices.length >= MAX_CHOICES_PER_BLOCK) break;
    }
    if (choices.length < 2) continue;

    const text = lines.slice(0, i + 1).join("\n").trim();
    return {
      body: text,
      choices,
      segments: [
        { type: "text", text },
        { type: "choices", choices },
      ],
    };
  }
  return null;
}

/**
 * 识别正文里所有「【请选择】」候选块。每个块至少 2 项才认为可点击;整篇一个可点块都没有时返回 null,
 * 避免把普通清单误当选择。
 */
export function parseChoiceOptions(content: string): ParsedChoiceBlock | null {
  if (!content) return null;
  const lines = content.replace(/\r\n?/g, "\n").split("\n");
  const segments: ParsedChoiceSegment[] = [];
  let buffer: string[] = [];
  let sawChoiceBlock = false;

  const flushText = () => {
    const text = buffer.join("\n").trim();
    if (text) segments.push({ type: "text", text });
    buffer = [];
  };

  let i = 0;
  while (i < lines.length) {
    const header = parseHeaderLine(lines[i]);
    if (header.isHeader) {
      const { choices, end } = collectChoices(lines, i + 1);
      if (choices.length >= 2) {
        // 标记与题干同行时,先把题干并回正文,渲染层才不会丢掉这道题在问什么。
        if (header.question) buffer.push(header.question);
        flushText();
        segments.push({ type: "choices", choices });
        sawChoiceBlock = true;
        i = end;
        continue;
      }
      // 候选不足两项:不当作选择块,标记行原样落回正文。
      buffer.push(lines[i]);
      i += 1;
      continue;
    }
    buffer.push(lines[i]);
    i += 1;
  }
  flushText();

  if (!sawChoiceBlock) return parseLegacyChoiceOptions(lines);
  return buildResult(segments);
}

/**
 * 取候选块前最近一段正文的末行当题干(如「1. 主色」),合并多问答案时用来标明哪个答案对应哪道题。
 */
export function choiceBlockQuestion(segments: ParsedChoiceSegment[], blockIndex: number): string {
  for (let i = blockIndex - 1; i >= 0; i--) {
    const segment = segments[i];
    if (segment.type !== "text") continue;
    const lines = segment.text.split("\n").map((line) => line.trim()).filter(Boolean);
    if (!lines.length) continue;
    return lines[lines.length - 1]
      .replace(/^\s*(?:[-•*]\s+|\d{1,2}[.、)）]\s*)/, "")
      .replace(/[*_`]/g, "")
      .replace(/[?？:：]\s*$/, "")
      .trim();
  }
  return "";
}

/**
 * 一轮多问:把各候选块的选择拼成一条答复(如「主色：黑色\n材质：加绒保暖」),
 * 用户逐题点选、全部选完才发送,避免只答一道 agent 就继续跑。
 */
export function buildMultiChoiceAnswer(
  segments: ParsedChoiceSegment[],
  blockIndexes: number[],
  selections: Record<number, string>,
): string {
  return blockIndexes
    .map((index) => {
      const value = selections[index] ?? "";
      const question = choiceBlockQuestion(segments, index);
      return question ? `${question}：${value}` : value;
    })
    .join("\n");
}
