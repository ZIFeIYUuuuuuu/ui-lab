import { z } from "zod";
export type Point = { x: number; y: number };
export type Spot = Point & {
  id: string;
  label: string;
  w: number;
  h: number;
  level: number;
};
export type Frame = {
  width: number;
  height: number;
  spots: Spot[];
  scrollX: number;
  scrollY: number;
  path: string;
};
const unit = z.number().finite().min(0).max(1);
export const pinSchema = z
  .object({
    target: z.string().min(1).max(360),
    x: unit,
    y: unit,
    kind: z.enum(["point", "box", "arrow"]),
    dx: z.number().min(-512).max(512),
    dy: z.number().min(-512).max(512),
  })
  .strict();
export type Pin = z.infer<typeof pinSchema>;
export type Status = "待处理" | "待复查" | "已解决";
export type Purpose = "样式" | "交互" | "结构";
export type Post = {
  purpose?: Purpose;
  expect?: string;
  evidence?: {
    clip: string;
    note: string;
    index: number;
    at: number;
    change: number;
    version?: string;
    pointer: number;
    route: string;
  };
  verifiedAction?: string;
  id: string;
  no: number;
  author: string;
  at: string;
  text: string;
  pin: Pin;
  label: string;
  status: Status;
  revision: number;
  replies: { author: string; text: string; at: string }[];
  shot?: string;
  origin?: string;
  outcome?: string;
};
export type Member = { id: string; name: string; cursor?: Pin; color: string };
export type CanvasData = {
  key: string;
  version: string;
  frame: Frame;
  posts: Post[];
  members: Member[];
  active?: string;
  hidden: boolean;
  tool: Pin["kind"];
  move?: string;
  paused: boolean;
  epoch: number;
};
export type Board = {
  archive?: { key: string; posts: Post[] };
  key: string;
  version: string;
  route: string;
  posts: Post[];
  members: Member[];
  active?: string;
  move?: string;
  hidden: boolean;
  paused: boolean;
  tool: Pin["kind"];
  sharing: boolean;
  expires?: number;
  selected: string[];
  batch?: string[];
  missing: string[];
  history: { key: string; name: string; count: number }[];
};
const id = z.string().uuid();
const body = z.string().trim().min(1).max(800);
export const writeNote = z.discriminatedUnion("op", [
  z.object({ op: z.literal("add"), pin: pinSchema, text: body }).strict(),
  z.object({ op: z.literal("reply"), id, text: body }).strict(),
  z.object({ op: z.literal("pointer"), pin: pinSchema.optional() }).strict(),
]);
export type Feedback = z.infer<typeof writeNote>;
export const notesAction = z.discriminatedUnion("op", [
  ...writeNote.options,
  z.object({ op: z.literal("frameNote"), clip: id, note: id }).strict(),
  z
    .object({
      op: z.literal("purpose"),
      id,
      purpose: z.enum(["样式", "交互", "结构"]),
      expect: z.string().trim().max(240),
    })
    .strict(),
  z
    .object({
      op: z.enum([
        "enter",
        "leave",
        "invite",
        "revoke",
        "pause",
        "hide",
        "export",
        "copyInvite",
        "cancelMove",
        "saveImage",
        "snapshot",
        "back",
      ]),
    })
    .strict(),
  z
    .object({ op: z.literal("tool"), tool: z.enum(["point", "box", "arrow"]) })
    .strict(),
  z
    .object({
      op: z.enum([
        "focus",
        "move",
        "select",
        "resolve",
        "copy",
        "crop",
        "check",
        "reject",
      ]),
      id,
    })
    .strict(),
  z.object({ op: z.literal("archive"), key: z.string().max(80) }).strict(),
  z.object({ op: z.literal("relocate"), id, pin: pinSchema }).strict(),
  z
    .object({
      op: z.literal("wheel"),
      dy: z.number().min(-2500).max(2500),
      x: unit,
      y: unit,
    })
    .strict(),
  z
    .object({
      op: z.literal("batch"),
      ids: z.array(id).min(1).max(12),
      revision: z.string().max(2000),
    })
    .strict(),
]);
export type NotesAction = z.infer<typeof notesAction>;
export const revisionOf = (rows: Post[]) =>
  rows
    .map((p) => p.id + "@" + p.revision)
    .sort()
    .join(",");
export function absolute(frame: Frame, pin: Pin) {
  const el = frame.spots.find((s) => s.id === pin.target);
  if (!el) return;
  return {
    x: el.x + el.w * pin.x,
    y: el.y + el.h * pin.y,
    dx: el.w * pin.dx,
    dy: el.h * pin.dy,
  };
}
export function hit(frame: Frame, pos: Point) {
  return frame.spots.find(
    (s) =>
      pos.x >= s.x && pos.y >= s.y && pos.x <= s.x + s.w && pos.y <= s.y + s.h,
  );
}
export function anchor(
  frame: Frame,
  start: Point,
  end: Point,
  kind: Pin["kind"],
): Pin | undefined {
  const spot = hit(frame, start);
  if (!spot) return;
  const cap = (n: number) => Math.max(0, Math.min(1, n));
  return {
    target: spot.id,
    x: cap((start.x - spot.x) / spot.w),
    y: cap((start.y - spot.y) / spot.h),
    dx: kind === "point" ? 0 : (end.x - start.x) / spot.w,
    dy: kind === "point" ? 0 : (end.y - start.y) / spot.h,
    kind,
  };
}
