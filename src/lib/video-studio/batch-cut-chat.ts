import type { BatchCutPreview, SourceBatchCutInput } from "@/lib/manual-video-editor/batch-cut-preview";

export type BatchCutChatProposal = Readonly<{
  plan: SourceBatchCutInput;
  preview: Omit<BatchCutPreview, "variants"> & {
    variants: readonly (BatchCutPreview["variants"][number] & { id: string })[];
    creditsPerRender: number;
  };
}>;

export type BatchCutChatReply = Readonly<{
  message: string;
  action?: "upload" | "wait";
  pendingSourceIds?: readonly string[];
  continuation?: BatchCutContinuation;
  proposal?: BatchCutChatProposal;
}>;

export type BatchCutVisualTarget = { label: string; durationSeconds?: number };

export type BatchCutContinuation = { kind: "preview"; plan: SourceBatchCutInput }
  | { kind: "inspect"; sourceIds: string[]; targets?: BatchCutVisualTarget[] };

export function isBatchCutRequest(message: string) {
  const content = message.replace(/\s+/gu, "");
  if (/(?:不想|不需要|不用|别|不要|不做)(?:做|用)?批量混[剪检]|批量混[剪检](?:是什么|是什么意思)|什么是批量混[剪检]/u.test(content)) return false;
  if (/批量.{0,4}(?:混剪|混检|剪辑|剪视频)|混剪.{0,12}(?:几条|多条|[二两三四五六七八九十\d]+条)|(?:同一条|同一套素材|这些素材).{0,16}(?:多个|几[个条]|不同).{0,4}版本|(?:剪|做|生成).{0,6}(?:两|[二三四五六七八九十\d]+|几|多)[个条].{0,8}(?:不同)?版本|切成.{0,6}(?:几|多|[二两三四五六七八九十\d]+)[段条]/u.test(content)) return true;
  const requestsMultipleVideos = /(?:剪|做|生成|出).{0,10}(?:[两二三四五六七八九十]|几|多|[2-9]|\d{2,})[个条版].{0,5}(?:短视频|视频|成片|片子|版本)/u.test(content);
  return requestsMultipleVideos && /(?:开头|片头|结尾|片尾|中间|镜头|画面).{0,12}(?:不同|不一样|换|各用|分别)|(?:不同|不一样|换).{0,8}(?:开头|片头|结尾|片尾|镜头|画面)|(?:同一|同样|同款|同一批|这批|这些|这一条).{0,6}(?:素材|视频)/u.test(content);
}
