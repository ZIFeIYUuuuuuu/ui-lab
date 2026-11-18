"use client";

import { useState, type ReactNode } from "react";
import type { CreativeRefMeta } from "@/lib/canvas/creative-ref";
import { CreativeRefCard } from "./CreativeRefCard";
import VideoPlanEditor from "./VideoPlanEditor";
import { parseMarkdownBlocks, type InlineMarkdownToken } from "./message-markdown";
import { ThinkingPill } from "@/components/moyag/fx/ThinkingOrb";
import { publicEditingAssistantText } from "@/components/moyag/editing-ux-safety";
import { buildMultiChoiceAnswer, parseChoiceOptions, type ChatChoiceOption } from "./choice-options";

export interface CanvasChatPanelMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt?: string;
  status?: "sending" | "streaming" | "error";
  /** "step" = 思考链步骤消息,进当前轮折叠链;缺省为正文气泡 */
  kind?: "step";
  /** 步骤名,如 创意策略 / 🔍 分析参考图 / 🎨 生成图片 */
  step?: string;
  /** 该轮携带的参考图(上传/加到对话框/@提及),user 气泡内显示缩略图 */
  referenceImageUrl?: string;
  /** 创意库引用卡片(应用脚本/灵感/场景):气泡显示卡片+补充话,content(完整 prompt)不直接铺出 */
  creativeRef?: CreativeRefMeta;
}

function InlineText({ tokens }: { tokens: InlineMarkdownToken[] }) {
  return (
    <>
      {tokens.map((token, index): ReactNode => {
        const key = `${token.type}-${index}`;
        if (token.type === "bold") return <strong key={key} className="font-semibold text-foreground">{token.text}</strong>;
        if (token.type === "code") {
          return (
            <code key={key} data-message-inline-code className="rounded bg-muted px-1 py-0.5 font-mono text-[0.92em] text-foreground">
              {token.text}
            </code>
          );
        }
        if (token.type === "link") {
          return (
            <a key={key} href={token.href} target="_blank" rel="noreferrer" className="font-medium text-[#E87D70] underline underline-offset-2">
              {token.text}
            </a>
          );
        }
        return <span key={key}>{token.text}</span>;
      })}
    </>
  );
}

function MarkdownLite({ text }: { text: string }) {
  return (
    <div data-message-text className="space-y-1 text-[13px] leading-5 text-muted-foreground">
      {parseMarkdownBlocks(text).map((block, index) => {
        if (block.type === "blank") return <div key={index} className="h-1.5" />;
        if (block.type === "code") {
          return (
            <pre key={index} data-message-code className="max-w-full overflow-x-auto rounded-md bg-muted p-2 text-xs text-foreground">
              <code>{block.text}</code>
            </pre>
          );
        }
        if (block.type === "heading") {
          return <div key={index} className="pt-1 font-semibold text-foreground"><InlineText tokens={block.tokens} /></div>;
        }
        if (block.type === "bullet") {
          return (
            <div key={index} className="flex gap-2">
              {/* 字形用 ·(不是 markdown 源码里的 -):清单靠 flex 拿悬挂缩进,标记长什么样与解析无关 */}
              <span className="mt-[1px] text-muted-foreground">·</span>
              <span className="min-w-0 flex-1"><InlineText tokens={block.tokens} /></span>
            </div>
          );
        }
        return <div key={index}><InlineText tokens={block.tokens} /></div>;
      })}
    </div>
  );
}

export default function MessageRenderer({
  message,
  onSend,
  answered = false,
  answeredValue = null,
  onAnswerSent,
  suppressStreamingPlaceholder = false,
}: {
  message: CanvasChatPanelMessage;
  onSend?: (text: string) => void;
  answered?: boolean;
  answeredValue?: string | null;
  onAnswerSent?: (value: string) => void;
  /** 思考链已在上方显示进行中动画时，不再让空正文消息重复渲染一颗 Thinking 球。 */
  suppressStreamingPlaceholder?: boolean;
}) {
  const isUser = message.role === "user";
  const [localChoice, setLocalChoice] = useState<string | null>(null);
  // 同一轮多问时,每个候选块各存一份选择;全部选完才发,不能点一个就继续。
  const [localSelections, setLocalSelections] = useState<Record<number, string>>({});
  // 空正文的流式态:点阵思考球替代旧「正在思考...」文案占位;正文一到即让位气泡。
  // 落盘缓存已滤 streaming 消息(CanvasChatPanel historyCache),F5 不会出现永挂球。
  if (!isUser && !message.content && message.status === "streaming") {
    if (suppressStreamingPlaceholder) return null;
    return (
      <div data-message-renderer data-message-role={message.role} data-message-status="streaming" className="flex justify-start text-sm">
        <ThinkingPill size="sm" label="Thinking…" />
      </div>
    );
  }
  const content = isUser ? message.content || "" : publicEditingAssistantText(message.content || "");
  const parsedChoices =
    !isUser &&
    message.kind !== "step" &&
    message.status !== "streaming" &&
    message.status !== "error"
      ? parseChoiceOptions(content)
      : null;
  const displayText = parsedChoices?.body || content;
  const choiceSegments = parsedChoices?.segments ?? null;
  const choiceBlocks: { index: number; choices: ChatChoiceOption[] }[] = [];
  choiceSegments?.forEach((segment, index) => {
    if (segment.type === "choices") choiceBlocks.push({ index, choices: segment.choices });
  });
  const multiQuestion = choiceBlocks.length > 1;
  const effectiveAnswered = answered || localChoice !== null;
  const effectiveAnsweredValue = answeredValue ?? localChoice;
  const remainingQuestions = choiceBlocks.filter((block) => !localSelections[block.index]).length;

  const selectChoice = (blockIndex: number, value: string) => {
    if (effectiveAnswered || !onSend) return;
    if (!multiQuestion) {
      if (onAnswerSent) {
        onAnswerSent(value);
      } else {
        setLocalChoice(value);
      }
      onSend(value);
      return;
    }
    const next = { ...localSelections, [blockIndex]: value };
    setLocalSelections(next);
    // 多问必须全部选完:先本地锁住避免父组件回填前重复点选,再一次性把整组答案发上去。
    if (choiceBlocks.every((block) => next[block.index])) {
      const answer = buildMultiChoiceAnswer(
        choiceSegments ?? [],
        choiceBlocks.map((block) => block.index),
        next,
      );
      setLocalChoice(answer);
      onAnswerSent?.(answer);
      onSend(answer);
    }
  };

  const selectedValueFor = (blockIndex: number) =>
    localSelections[blockIndex] ?? (multiQuestion ? null : effectiveAnsweredValue);

  // 每个问题块各自渲染一组可点选项;同一轮多问时按正文顺序逐块铺开,不再把后一题题干并进前一题的候选。
  const renderChoiceOptions = (choices: ChatChoiceOption[], segmentKey: string, blockIndex: number) => {
    const selectedValue = selectedValueFor(blockIndex);
    return (
    <div key={segmentKey} data-message-choice-options className="mt-2 flex flex-col gap-1">
      {choices.map((choice, index) => (
        <button
          key={`${segmentKey}-${choice.value}-${index}`}
          type="button"
          data-choice-option={index + 1}
          data-choice-selected={selectedValue === choice.value ? "1" : undefined}
          disabled={effectiveAnswered}
          onClick={() => selectChoice(blockIndex, choice.value)}
          className={`flex w-full items-start gap-2 rounded-md px-2 py-1.5 text-left text-[13px] transition-colors disabled:cursor-not-allowed ${
            selectedValue === choice.value
              ? "bg-foreground/10 text-foreground disabled:opacity-100"
              : "text-foreground hover:bg-accent disabled:opacity-45"
          }`}
        >
          <span
            aria-hidden="true"
            className={`mt-0.5 size-3 shrink-0 rounded-full border transition-colors ${
              selectedValue === choice.value
                ? "border-foreground bg-foreground"
                : "border-muted-foreground/60 bg-transparent"
            }`}
          />
          <span className="min-w-0 break-words whitespace-normal">{choice.label}</span>
        </button>
      ))}
    </div>
    );
  };

  return (
    <div
      data-message-renderer
      data-message-role={message.role}
      data-message-status={message.status || "ready"}
      className={`flex text-sm ${isUser ? "justify-end" : "justify-start"}`}
    >
      <div
        className={`max-w-[88%] rounded-lg border px-3 py-2 shadow-sm ${
          isUser
            ? "border-[#C94E58] bg-[#C94E58] text-white"
            : message.status === "error"
              ? "border-destructive/30 bg-destructive/10 text-foreground"
              : "border-border bg-card text-foreground"
        }`}
      >
        {isUser ? (
          <div className="space-y-1.5">
            {message.creativeRef && <CreativeRefCard refMeta={message.creativeRef} tone="bubble" />}
            {message.referenceImageUrl && (
              <img
                data-message-ref-thumb
                src={message.referenceImageUrl}
                alt=""
                className="max-h-24 rounded-md object-cover"
              />
            )}
            {/* 挂了引用卡片时正文只显示用户补充话(完整 prompt 在 content 供大脑,不铺进气泡) */}
            {message.creativeRef ? (
              message.creativeRef.displayText ? (
                <div data-message-text className="whitespace-pre-wrap break-words text-[13px] leading-5">
                  {message.creativeRef.displayText}
                </div>
              ) : null
            ) : (
              <div data-message-text className="whitespace-pre-wrap break-words text-[13px] leading-5">
                {content}
              </div>
            )}
          </div>
        ) : (
          <>
            {choiceSegments ? (
              <>
                {choiceSegments.map((segment, index) =>
                  segment.type === "text" ? (
                    <MarkdownLite key={`segment-text-${index}`} text={segment.text} />
                  ) : onSend && message.kind !== "step" ? (
                    renderChoiceOptions(segment.choices, `segment-choices-${index}`, index)
                  ) : (
                    <MarkdownLite
                      key={`segment-choices-${index}`}
                      text={segment.choices.map((choice) => `· ${choice.label}`).join("\n")}
                    />
                  ),
                )}
                {multiQuestion && !effectiveAnswered && (
                  <div data-message-choice-hint className="mt-2 text-xs text-muted-foreground">
                    还有 {remainingQuestions} 道题未选，全部选完后再继续
                  </div>
                )}
              </>
            ) : (
              <MarkdownLite text={displayText} />
            )}
            {onSend && message.kind !== "step" && message.status !== "streaming" && (
              <VideoPlanEditor content={displayText} onSend={onSend} />
            )}
          </>
        )}
      </div>
    </div>
  );
}
