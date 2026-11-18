/**
 * 本地文件多选上传 → 参考图的**纯函数编排层**。
 *
 * 为什么要有这一层:本仓 vitest 是 `environment:"node"` 且无 jsdom,组件渲染测不了。
 * 把"收几张、给谁打标记、落在哪"这些真正会错的判断全挪进纯函数,才有东西可以钉。
 *
 * 设计上最要紧的一条:**"落画布"与"当参考图"是两件事,不能捆在一起**。
 * 上限 6 是上游多模态通道对「一条消息能带几张图」的约束,不是"画布只能放 6 张"。
 * 早前把两者合一的写法会导致画布上已有 6 个标记时用户连图都传不进来 —— 上传的第一层语义
 * (把素材放进这个项目)被第二层语义(当本轮参考图)劫持了。所以这里全收进画布,只夹紧打标记的张数。
 */

import { AUDIO_EXTS, isAudioUpload } from "@/components/moyag/canvas/narration-audio";

import { LIBRARY_ASSET_MIME } from "./library";
import { BATCH_CELL, batchSlot, type Point, type Size } from "./placement";
import { MAX_REFERENCE_IMAGES } from "./reference-limits";

/** 分流只看名字与 MIME,不读文件内容 —— 与既有单文件路径同款判据。 */
export interface UploadCandidate {
  name: string;
  type: string;
}

export interface UploadPartition<T> {
  /** 走参考图链路:上传取 URL → 落画布 → 按额度打编号标记 */
  images: T[];
  /** 视频资产:上传到项目素材 → 落成持久化视频节点 */
  videos: T[];
  /** 走音色问询(「这段录音是要建音色还是当素材」) */
  audio: T[];
  /** 其余一律当资料入库 */
  documents: T[];
}

export function isVideoUpload(name: string, type: string) {
  if (type.startsWith("video/")) return true;
  const lower = name.toLowerCase();
  return VIDEO_EXTS.some((ext) => lower.endsWith(ext));
}

/**
 * 按用途把一次多选分成三路。
 *
 * 判定顺序**照抄改造前的单文件路径**:先认音频(MIME 或扩展名,Windows 上 .m4a/.flac 常报空 MIME),
 * 再认图片(只认 MIME),剩下的当文档。
 * ⚠️ 副作用是「MIME 为空的 .png」会落进 documents。这是既有行为,本次原样保留 ——
 * 改成按扩展名认图片是另一件事,单独一车,别混在多选里悄悄改掉。
 */
export function partitionUploads<T extends UploadCandidate>(files: readonly T[]): UploadPartition<T> {
  const out: UploadPartition<T> = { images: [], videos: [], audio: [], documents: [] };
  for (const file of files) {
    if (isAudioUpload(file.name, file.type)) out.audio.push(file);
    else if (isVideoUpload(file.name, file.type)) out.videos.push(file);
    else if (file.type.startsWith("image/")) out.images.push(file);
    else out.documents.push(file);
  }
  return out;
}

export interface BudgetedSelection<T> {
  accepted: T[];
  /** 没收下的个数(个数超限 + 字节超限合计) */
  dropped: number;
  /** 为什么停:两种原因的下一步动作不一样(太多→分批;太大→压缩或换路径),所以必须分开 */
  reason: "count" | "bytes" | null;
}

/**
 * 本地导入的双闸:**个数和字节都要卡**。
 *
 * 只卡个数是假的闸。工具条/拖入/粘贴这条路把文件读成 dataURL 直接塞进元素,而每个元素把同一条
 * dataURL 存了三份(thumbnail_url / asset_ref.url / metadata.url),整份 `elementsJson` 又要
 * `PUT /api/canvas/[id]/state` 回服务端 —— base64 再涨 1/3。于是「3 个文件」这种远没到个数上限的
 * 批次,只要是手机照就能顶穿 24MB 的请求体上限;顶穿之后不是报错,是画布**存不进库**、刷新即丢。
 *
 * 单个文件自己就超预算时仍然收下它:否则用户拖一张大图进来会"什么都没发生",
 * 那是比截断更糟的形态(既没结果也没解释)。
 */
export function selectWithinBudget<T extends { size: number }>(
  files: readonly T[],
  maxCount: number,
  maxBytes: number,
  /** 计入画布存档字节的文件；SourceMedia 视频应返回 0。缺省仍按真实 size，兼容旧调用方。 */
  storedBytes: (file: T) => number = (file) => file.size,
): BudgetedSelection<T> {
  const accepted: T[] = [];
  let bytes = 0;
  let reason: "count" | "bytes" | null = null;
  for (const file of files) {
    if (accepted.length >= maxCount) {
      reason = "count";
      break;
    }
    const fileBytes = Math.max(0, storedBytes(file));
    if (accepted.length > 0 && bytes + fileBytes > maxBytes) {
      reason = "bytes";
      break;
    }
    accepted.push(file);
    bytes += fileBytes;
  }
  const dropped = files.length - accepted.length;
  return { accepted, dropped, reason: dropped > 0 ? reason : null };
}

export interface ReferenceIntakePlan {
  /** 前 markCount 张落画布后自动打编号标记(= 本轮会被送给模型的参考图) */
  markCount: number;
  /** 落了画布、但没打标记的张数(超出模型一次能认的上限) */
  unmarkedCount: number;
  /** 需要向用户交代的取舍;null = 全收了,没什么可说的 */
  notice: string | null;
}

/**
 * 一批图片进来时:全部落画布,但只给额度内的打标记。
 *
 * 额度是**全局的**(画布上已有的标记要占位),不是每批算一次 —— 否则连传两批 4 张,
 * 界面上 8 个标记徽标,服务端 `collectReferenceUrls` 安静地只送前 6 张。
 */
export function planReferenceIntake(
  incoming: number,
  existingMarkCount: number,
  cap: number = MAX_REFERENCE_IMAGES,
): ReferenceIntakePlan {
  const total = Math.max(0, Math.trunc(incoming));
  if (total === 0) return { markCount: 0, unmarkedCount: 0, notice: null };

  // 已有标记可能超过上限(用户手动一个个打的),额度按 0 兜底,不让它算成负数
  const room = Math.max(0, cap - Math.max(0, Math.trunc(existingMarkCount)));
  const markCount = Math.min(total, room);
  const unmarkedCount = total - markCount;

  if (unmarkedCount === 0) return { markCount, unmarkedCount, notice: null };

  // 禁止静默截断:被放弃的张数与上限都要出现在这句话里,用户才知道"少的那几张去哪了"
  //
  // ⚠️ 措辞是「先取消再标」而不是「可手动改标记」:手动打标记那条路现在由 marks.planMarkToggle
  // 卡着同一个 cap(满额时拒绝、但永远放行取消),总数进不去第 7 张。早前它没有上限,
  // 用户照提示标到第 7 张,服务端 collectReferenceUrls 会安静地只送前 6 张 —— 那正是本模块
  // 头注宣称要消灭的静默截断,而提示语反倒成了它的入口。两处口径必须一起改,别只改一边。
  return {
    markCount,
    unmarkedCount,
    notice:
      `已放入 ${total} 张,其中 ${markCount} 张设为本轮参考图;` +
      `另 ${unmarkedCount} 张已在画布上但未设为参考图(一次最多带 ${cap} 张;要换哪几张,先取消已有标记再标)。`,
  };
}

/**
 * 一批本地文件的落位:整块矩形由调用方预留一次(findFreeRect),这里只把第 i 张放进第 i 格。
 *
 * 为什么不逐张 `freeSpot`:那个函数读的是当前节点快照,而 React state 要下一帧才回流 ——
 * 同步循环里连调 N 次会拿到同一份"还没有新图"的快照,给出同一个坐标,N 张全叠在一起。
 * 按批预留是仓里既有的解法(见 placement.ts 头注的 45° 阶梯事故),这里直接复用,不另造几何。
 */
export function planBatchPositions(count: number, size: Size, origin: Point, cell?: number): Point[] {
  const total = Math.max(0, Math.trunc(count));
  if (total === 0) return [];
  // 缺省沿用仓里既有的 320 步距(280² 的图之间留 40px 白),只有元素比格子还大时才撑开 ——
  // 否则 batchSlot 的步距等于元素边长,相邻两张会边贴边零间隙(不算重叠,所以只有钉死坐标的
  // 那条测试拦得住,"两两不重叠"那条会放它过去)。
  const step = Math.max(cell ?? BATCH_CELL, size.w, size.h);
  return Array.from({ length: total }, (_, index) => {
    const slot = batchSlot(index, total, step);
    return { x: origin.x + slot.x, y: origin.y + slot.y };
  });
}

/**
 * 对话框收的文档扩展名。与上传按钮 accept 同源 —— 这两个名单从今起只有这一份,别再手抄。
 *
 * ⚠️这份名单的唯一判据是「服务端 parseDocument 抽不抽得出文字」,不是「看起来像不像资料」。
 * 收了却抽不出字,用户拿到的是一句「已存进资料库,但对话引用不到它」—— 那是把无效操作
 * 包装成成功。2026-08-22 加进 Office 三件套,正因为服务端同一天才真能读它们
 * (soffice 转 PDF → 复用既有 PDF 链);在那之前把它们挡在门外是**对的**。
 * 以后也一样:先有服务端能力,这里才跟着放。
 */
export const CHAT_DOC_EXTS = [
  ".pdf", ".txt", ".md", ".json", ".csv",
  ".doc", ".docx", ".ppt", ".pptx", ".xls", ".xlsx",
] as const;

/**
 * 上传按钮 input[accept] 的唯一来源:image/* + audio/*(外加 Windows 报空 MIME 的音频扩展)+ 文档扩展。
 * ⚠️ 由此按钮的文件选择器比旧手抄串多认几个音频扩展(.ogg/.wma/.aiff 等)——isAudioUpload 本来就收它们,
 * 旧 accept 是漏抄,这里是追平不是放宽。
 */
export const CHAT_UPLOAD_ACCEPT = ["image/*", "video/*", "audio/*", ...CHAT_DOC_EXTS, ...AUDIO_EXTS].join(",");

/** 对话框收货的前置过滤。⚠️`accept` 属性只是文件选择器的**提示**,不是校验:
 *  用户在系统对话框里切「所有文件」照样挑得出 .exe/.mp4 —— 所以按钮那条路也必须过这道闸
 *  (见 screenChatUploads),不能只靠 accept。 */
export function isChatUploadAccepted(name: string, type: string): boolean {
  if (isAudioUpload(name, type)) return true;
  if (type.startsWith("image/")) return true;
  if (isVideoUpload(name, type)) return true;
  const lower = name.toLowerCase();
  return CHAT_DOC_EXTS.some((ext) => lower.endsWith(ext));
}

/**
 * 这次粘贴该不该被对话框接管。纯函数,可单测 —— 这是本车最容易踩错的一条判定。
 *
 * 判据不是「有没有文件」,而是「有没有 text/html」:Excel/Word/Outlook/网页富文本选区被复制时,
 * 浏览器会把内容**额外渲染成一张 image.png 塞进 clipboardData.files**,同时带 text/html。
 * 若只看 files 非空就接管,用户从表格里复制一段单元格粘进来,得到的是一张表格截图 +
 * 他真正要的文字被吞掉 —— 对天天在表格里干活的电商卖家是致命回归。
 * 所以只在**没有 text/html** 时才当文件接管:截图、资源管理器文件、右键「复制图片」都不带
 * text/html,不受影响;带 text/html 的一律让给默认粘贴(文字进输入框)。
 */
export function shouldInterceptPaste(types: readonly string[], fileCount: number): boolean {
  if (fileCount <= 0) return false;
  return !types.includes("text/html");
}

/**
 * 这次拖放该不该被对话框接管。纯函数,可单测。
 *
 * 判据是「是不是 OS 文件拖拽」(`dataTransfer.types` 含 `"Files"`),不是「有没有文件」——
 * 拖入的 `dataTransfer.files` 只在 drop 那一刻才可读,dragover 期间恒为空,所以门控只能看 types。
 * 两条让位:①站内资料库卡片拖拽带自定义 MIME(`LIBRARY_ASSET_MIME`),那条归画布,即便浏览器
 * 顺带塞了 `"Files"` 也让位;②纯文字 / 网页链接 / 网页图拖拽不带 `"Files"`(只有 text/plain、
 * text/uri-list、text/html),放行浏览器默认(拖字进输入框是合法行为,不能吞)。
 *
 * ⚠️「拖拽是否从面板内部发起」(把成品图往外拖)是 DOM 运行时状态,不进纯函数,由接线层用 ref 另判。
 * 调用方务必先 `Array.from(dataTransfer?.types ?? [])` 归一:某些浏览器 types 是 DOMStringList,
 * 直接 `.includes` 会抛在 dragover 里 → 连 preventDefault 都没跑 → 整页被文件替换。
 */
export function shouldInterceptDrop(types: readonly string[]): boolean {
  if (types.includes(LIBRARY_ASSET_MIME)) return false;
  return types.includes("Files");
}

/** 剪贴板给截图起的占位名(Chromium 全叫 image.png):原名没有信息量,换掉才不会张张同名。 */
const GENERIC_CLIPBOARD_NAME = /^image\.(png|jpe?g|gif|webp|bmp)$/i;
const MIME_EXT: Record<string, string> = {
  "image/png": "png", "image/jpeg": "jpg", "image/gif": "gif", "image/webp": "webp", "image/bmp": "bmp",
};
/** 视频扩展名兜底。Windows 上 .mov/.mkv 常报空 MIME,只看 video/* 会漏掉真实的视频文件。 */
const VIDEO_EXTS = [".mp4", ".mov", ".m4v", ".webm", ".mkv", ".avi", ".flv", ".wmv"];

export interface ChatUploadScreen<T> {
  /** 收下的**原对象**(不是副本):下游要拿真 File 去 POST /api/upload */
  accepted: T[];
  /** 一句话交代拒了什么;null = 全收 */
  rejectedNote: string | null;
}

/**
 * 对话框收货的**唯一硬闸**——粘贴与上传按钮共用这一道。
 *
 * 为什么按钮那条路也要过闸:`accept` 属性只是文件选择器的过滤**提示**,用户切到「所有文件」
 * 就能挑出 .mp4/.exe;进来之后 partitionUploads 的"其余一律当文档"会把它们兜进资料库,
 * 上传、落库、抽出 0 个字,再回一句「已存进资料库但引用不到」。粘贴那条路本来就滤了,
 * 按钮这条路是同一个语义漏在外面的另一半 —— 所以闸放在两条路的交汇处,而不是各写一遍。
 */
export function screenChatUploads<T extends UploadCandidate>(files: readonly T[]): ChatUploadScreen<T> {
  const accepted: T[] = [];
  const rejected: string[] = [];
  let hasVideo = false;
  for (const file of files) {
    if (isChatUploadAccepted(file.name, file.type)) {
      accepted.push(file);
      continue;
    }
    rejected.push(file.name || file.type || "未知文件");
    const lower = file.name.toLowerCase();
    if (file.type.startsWith("video/") || VIDEO_EXTS.some((ext) => lower.endsWith(ext))) hasVideo = true;
  }
  const rejectedNote = rejected.length
    ? `已忽略 ${rejected.length} 个不支持的文件:${rejected.join("、")}` + (hasVideo ? ";视频请直接拖进画布" : "")
    : null;
  return { accepted, rejectedNote };
}

export interface PasteIntakePlan {
  /** 收下的文件:原 FileList 下标 + 该用的名字(联动改名后) */
  accepted: { index: number; name: string }[];
  /** 一句话交代拒了什么;null = 全收 */
  rejectedNote: string | null;
}

/**
 * 粘贴分拣。纯函数:不碰 File 对象、不碰时钟(stamp 由调用方给),vitest node 环境可测。
 * 收不收由 screenChatUploads 统一裁决,这里只管**改名**那一半。
 * 改名只动"名字没有信息量"的截图占位名;资源管理器复制来的真名文件一个字不动。
 */
export function planPasteIntake(files: readonly UploadCandidate[], stamp: string): PasteIntakePlan {
  const accepted: { index: number; name: string }[] = [];
  let renamed = 0;
  // ⚠️不能用 `{...file, index}` 展开:实参是真 File,name/type 是原型上的 getter,展开会拿到空对象。
  const screened = screenChatUploads(files.map((file, index) => ({ name: file.name, type: file.type, index })));
  screened.accepted.forEach((file) => {
    const index = file.index;
    let name = file.name;
    if (file.type.startsWith("image/") && (name === "" || GENERIC_CLIPBOARD_NAME.test(name))) {
      renamed += 1;
      // MIME 优先于占位名的扩展名:Chrome 有时给 image.png 却是 webp 字节,信名字就把 ext 存错了。
      const dot = name.lastIndexOf(".");
      const ext = (MIME_EXT[file.type] ?? (dot >= 0 ? name.slice(dot + 1) : "png")).toLowerCase();
      name = `粘贴图-${stamp}${renamed > 1 ? `-${renamed}` : ""}.${ext}`;
    }
    accepted.push({ index, name });
  });
  return { accepted, rejectedNote: screened.rejectedNote };
}
