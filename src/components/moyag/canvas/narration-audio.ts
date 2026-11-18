/**
 * 麦克风录音 → wav 编码(B1)。
 * MediaRecorder 只产 webm/mp4/ogg,而百炼建音色只认 wav/mp3/m4a——故录完在前端用 AudioContext
 * 解码成 PCM,再编成 16bit 单声道 wav(≥24kHz 单声道满足上游要求),走现有 enroll 链。纯前端,不碰后端。
 */

// 扩展名兜底名单:MIME 靠不住(Windows 上 .flac/.opus 常报空串,查表没命中就给空),
// 但扩展名是用户自己文件的事实。两者取或——只要有一个说是音频就按音频待。
// 故意不收 .webm:同扩展名既可能是音频也可能是视频,交给 MIME 判(audio/webm 会命中)。
export const AUDIO_EXTS = [".mp3", ".wav", ".m4a", ".aac", ".flac", ".ogg", ".oga", ".opus", ".wma", ".amr", ".aiff", ".aif", ".caf", ".mp4a"];

/**
 * 这个上传是不是音频?纯函数,可单测。
 * 用途:对话框里传进来的录音不能再当"文档"收进资料库(抽不出一个字、还回一句"已收录"的假成功),
 * 得先认出来是音频,才谈得上问用户"这是要用作口播音色吗"。
 */
export function isAudioUpload(fileName: string, mimeType: string): boolean {
  if (mimeType.toLowerCase().startsWith("audio/")) return true;
  const name = fileName.toLowerCase();
  return AUDIO_EXTS.some((ext) => name.endsWith(ext));
}

/**
 * getUserMedia 失败 → 一句说得清「为什么」且指得出「下一步」的话。纯函数,可单测。
 *
 * 早前这里是一句大一统的「麦克风权限被拒或不可用,可改用上传文件」。它同时覆盖了
 * 权限被拒、设备没插、被别的程序占用、站点策略挡下 —— 四种病因、四种解法,却只给一句话,
 * 用户唯一能做的就是放弃录音改传文件。而真正拦住老板那次的根本不在他这一侧:
 * 是站点自己发的 `Permissions-Policy: microphone=()` 把整页的麦克风关死了,
 * 浏览器连授权弹窗都不会弹,用户翻遍权限设置也翻不出所以然(见 next.config.ts)。
 *
 * ⚠️ 关键一点:被 permissions policy 挡下时,规范(mediacapture-main)规定抛的是 **NotAllowedError**,
 * 和"用户点了拒绝"同名——单看 err.name 分不出这两者。所以策略拦截由调用方用 `policyBlocked`
 * 显式告知(探针见 NarrationComposer 的 micPolicyBlocked),这里不做无谓的猜测;
 * 探不出来时(非 Chromium 没有这个 API),NotAllowedError 的文案必须把"权限本来就是允许"
 * 这条岔路一并交代,不能只教人去地址栏点一遍——他点完刷新还是失败,就又成了死胡同。
 *
 * 判定优先级:非安全上下文 > 站点策略 > err.name。前两者都是确知的病因,不该降级成猜。
 */
export function describeMicFailure(
  err: unknown,
  opts?: { secureContext?: boolean; policyBlocked?: boolean }
): string {
  if (opts?.secureContext === false) {
    return "当前不是安全环境(需 https 或 localhost),浏览器不允许调用麦克风。请用 https 地址打开本站,或改用上传文件。";
  }
  if (opts?.policyBlocked === true) {
    return "本站的站点策略当前不允许调用麦克风(响应头 Permissions-Policy),这不是你的权限设置问题。请联系管理员放行,或改用上传文件。";
  }
  const name = typeof err === "object" && err !== null && "name" in err ? String((err as { name: unknown }).name) : "";
  switch (name) {
    case "NotAllowedError":
    case "PermissionDeniedError":
      // 一个 name 罩着三种病因:用户点了拒绝 / 系统隐私开关关着 / 站点策略挡下(policyBlocked 探不到时)。
      // 三条都得说,只说第一条 = 让后两种情形的用户在权限面板里原地打转。
      // Chrome 改完站点权限要刷新页面才生效,这句也不能省。
      return "浏览器没有放行麦克风:点地址栏左侧的图标把「麦克风」设为允许,改完刷新页面再试。若那里本来就是允许,多半是系统隐私设置或本站策略挡下的,可改用上传文件。";
    case "NotFoundError":
    case "DevicesNotFoundError":
      return "没找到麦克风设备:确认耳机/麦克风已插好并在系统声音设置里启用,再试一次;也可改用上传文件。";
    case "NotReadableError":
    case "TrackStartError":
      // Windows 上最常见的一条:会议/直播/录屏软件独占了输入设备。
      return "麦克风被其他程序占用(会议、直播、录屏软件常见),关掉它再试;也可改用上传文件。";
    case "OverconstrainedError":
    case "ConstraintNotSatisfiedError":
      return "当前麦克风不满足录音要求,换一个输入设备再试;也可改用上传文件。";
    case "AbortError":
      return "麦克风启动被中断,请再点一次现场录制;也可改用上传文件。";
    case "SecurityError":
      // 旧浏览器对"非安全上下文"的历史命名(今天基本由 mediaDevices===undefined 取代),留着兜底。
      return "当前页面不被允许调用麦克风,多为没用 https 打开。请换 https 地址再试;也可改用上传文件。";
    default:
      // 认不出就把 name 原样带出来:留一条能查的线索,好过一句放之四海而皆准的废话。
      return `麦克风打不开${name ? `(${name})` : ""},可改用上传文件。`;
  }
}

/** PCM float 样本 + 采样率 → 16bit 单声道 wav 字节(标准 RIFF/WAVE 头)。纯函数,可单测。 */
export function encodeWavPcm16(samples: Float32Array, sampleRate: number): Uint8Array {
  const dataLen = samples.length * 2;
  const bytes = new Uint8Array(44 + dataLen);
  const view = new DataView(bytes.buffer);
  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  };
  writeStr(0, "RIFF");
  view.setUint32(4, 36 + dataLen, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true); // fmt chunk 长度
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // 单声道
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); // 字节率 = sampleRate * 声道 * 位深/8
  view.setUint16(32, 2, true); // 块对齐 = 声道 * 位深/8
  view.setUint16(34, 16, true); // 位深
  writeStr(36, "data");
  view.setUint32(40, dataLen, true);
  let off = 44;
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(off, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    off += 2;
  }
  return bytes;
}

function bytesToBase64(bytes: Uint8Array): string {
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

/**
 * wav data URL → File。现场录制的样本转档成功后就该被"攥住"(与窗内选文件同一条纪律):
 * enroll 失败——包括平台欠费这类与录音毫无关系的失败——槽位才能退 pending 原地重试,
 * 而不是让刚录的声音连同重试按钮一起消失、逼用户重录一遍。
 */
export function wavDataUrlToFile(dataUrl: string, name: string): File {
  const base64 = dataUrl.slice(dataUrl.indexOf(",") + 1);
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new File([bytes], name, { type: "audio/wav" });
}

/**
 * 静音门槛(float 标度,≈-54dBFS)。与服务端 VOICE_SAMPLE_SILENCE_MAX_ABS(voice-sample.ts,
 * int16 66)是同一条线,有跨模块不变式测试钉着;写成 66/0x7fff 而不是手抄 0.002,是让边界
 * 与 encodeWavPcm16 的正数标度(s*0x7fff)逐 LSB 对齐——客户端放行的临界值编码后恰是 66,
 * 服务端同样放行,不存在"客户端放、服务端拒"的夹缝档。2026-07-29 生产实锤:两次现场录制
 * 全程数字静音,送上游只换回英文 422——录完的那一刻本地就该判掉,别烧 enroll。
 */
export const RECORDING_SILENCE_MAX_ABS = 66 / 0x7fff;

/** 最大绝对幅度:录出来的到底有没有声音。O(n) 一遍扫,样本在手不设采样窗 */
export function floatPeak(samples: Float32Array): number {
  let max = 0;
  for (let i = 0; i < samples.length; i++) {
    const v = Math.abs(samples[i]);
    if (v > max) max = v;
  }
  return max;
}

/**
 * 解码结果 → 单声道样本。刻意**混合全部声道**而不是取 getChannelData(0):麦克风流理论上可能
 * 是"0 声道死、1 声道活"的多声道(exotic 但审查判定为静音误判仅存的活口),只取 0 会把有声
 * 录音判成静音、再拿话术指控用户的麦克风——自封闭的错误归因。混合后这个假设被永久关闭。
 */
export function mixToMono(audioBuffer: Pick<AudioBuffer, "numberOfChannels" | "length" | "getChannelData">): Float32Array {
  if (audioBuffer.numberOfChannels <= 1) return audioBuffer.getChannelData(0);
  const out = new Float32Array(audioBuffer.length);
  for (let c = 0; c < audioBuffer.numberOfChannels; c++) {
    const ch = audioBuffer.getChannelData(c);
    for (let i = 0; i < out.length; i++) out[i] += ch[i];
  }
  const n = audioBuffer.numberOfChannels;
  for (let i = 0; i < out.length; i++) out[i] /= n;
  return out;
}

/** 录音 blob → wav data URL + 峰值幅度(浏览器:AudioContext 解码 + encodeWavPcm16)。解码失败抛错由调用方兜。 */
export async function blobToWavDataUrl(blob: Blob): Promise<{ dataUrl: string; maxAbs: number }> {
  const arrayBuffer = await blob.arrayBuffer();
  const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new Ctor();
  try {
    const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
    const samples = mixToMono(audioBuffer);
    const wav = encodeWavPcm16(samples, audioBuffer.sampleRate);
    return { dataUrl: `data:audio/wav;base64,${bytesToBase64(wav)}`, maxAbs: floatPeak(samples) };
  } finally {
    void ctx.close();
  }
}
