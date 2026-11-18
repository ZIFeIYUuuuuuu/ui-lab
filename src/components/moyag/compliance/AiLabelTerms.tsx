"use client";

/**
 * AI 生成内容标识须知的条款正文 —— 弹窗与个人中心设置节共用的**单一事实源**。
 *
 * 改这里的任何一条,必须同时把 src/lib/compliance/ai-label-doc.ts 的 AI_LABEL_DOC_VERSION 往前推:
 * 同意是对具体文案的同意,文案改了旧同意就不覆盖新内容,老用户得被重新问一次。
 *
 * 这里只记录「你的选择」,不收集 IP/浏览器标识——所以条款里也没有那一条要告知的事。
 * 日后若真要留取证日志,记得**同一车**把告知补进条款并推版本号:在一个专门用来演示
 * 「依法告知」的弹窗里做了没说的事,比不做更糟。
 *
 * 文案按**平台今天的真实能力**写,不写「所有生成内容默认带水印」这类做不到的承诺:
 * 现状(2026-07-28 起)是**全平台无一处画面显式水印**——图片与剪辑视频本来就不带(向上游
 * 传 watermark:false),口播/数字人的角标当日按产品拍板撤除,只留文件元数据里的隐式标识。
 * 合规文案里说了做不到的事,比不说更糟;这段曾经写着「口播强制带角标、依法不可关」,
 * 管线一改它就成了假话,故与 narration/postprocess.ts 同车改掉。
 */

export function AiLabelTerms() {
  return (
    // 对比度是刚需不是审美:正文用 foreground/90 而不是 muted-foreground——后者暗色下只有
    // 0.6 亮度,叠在半透明卡片上读起来一片灰。这是要人逐字读完再签字的文本,不是辅助说明。
    // 行高 26 而不是 28:四条条款要在一屏内排完不出滚动条,26 是「还宽松」与「装得下」的平衡点。
    <div className="space-y-2.5 text-sm leading-[26px] text-foreground/90">
      <p>
        一、根据《人工智能生成合成内容标识办法》等法律法规，AI 生成合成内容用于网络公开传播时，
        必须添加<strong className="font-semibold text-foreground">「AI 生成」显式标识</strong>。
      </p>
      {/* 四边同款圆角:不用 border-l 做强调条——那会让左边两个角在视觉上被拉直,
          与卡片的统一圆角打架。改用整圈 ring + 底色区分层次。 */}
      <ol className="space-y-2 rounded-[14px] bg-foreground/[0.055] px-4 py-3 ring-1 ring-foreground/[0.07]">
        <li>
          1. 平台内的<strong className="font-semibold text-foreground">口播、数字人视频属于深度合成内容</strong>，
          成片一律写入「AI生成」文件元数据标识（隐式标识），<strong className="font-semibold text-foreground">依法不可关闭</strong>。
        </li>
        <li>
          2. 平台对生成内容<strong className="font-semibold text-foreground">当前一律不添加画面显式水印</strong>（图片、剪辑视频、口播视频同）；
          你将其用于公开传播时，需自行标注「AI 生成」。
        </li>
        <li>
          3. 下方开关用于登记你的水印偏好与承诺；平台上线图片、视频水印能力后将按此设置生效。
        </li>
      </ol>
      <p>
        二、你知悉并承诺：无显式标识的内容
        <strong className="font-semibold text-foreground">仅用于本地学习、收藏、内部研究等非公开场景</strong>；
        若用于任何网络公开传播场景，你必须
        <strong className="font-semibold text-foreground">主动声明「AI 生成」</strong>，
        并使用传播平台提供的标识功能进行标识。
      </p>
      <p>
        三、你无论本地使用还是公开传播生成内容，均须严格遵守国家法律法规和公序良俗，禁止侵犯他人知识产权、
        肖像权、名誉权、隐私权等合法权益，不得利用本服务从事各类违法犯罪活动。
      </p>
      <p>
        四、你如将生成内容用于违法违规用途，或因未履行 AI 标识义务，因此所发生的后果和责任均由你自行承担。
      </p>
    </div>
  );
}
