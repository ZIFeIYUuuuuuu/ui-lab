/**
 * 「哪一句异常文案可以给用户看」——CAD 线上**唯一**的判据。
 *
 * 原先这件事有三份各自为政的实现(`run-turn.ts` 的 `ourVerdict` + 两条路由各自的
 * `validationMessage`),而且三份都是**黑名单**:先设想内情长什么样(带路径、带 code、
 * 一串英文),再把长成那样的挡掉。黑名单在这件事上原理上就是错的——
 *
 *   要挡的东西的形状**不由我们决定**。Prisma 换一版报错措辞、内核换一个 OCCT 版本、
 *   某个同事在 `throw new Error(\`租户段 ${owner} 不可用\`)` 里插一个变量,黑名单就漏了。
 *   实测过的漏法就是最后这个:一句**纯中文、不带路径、不带 code** 的异常
 *   (`租户段 ten_victim ...`)四条否决条件一条都不碰,原样进了用户的气泡。
 *
 * 所以判据反过来:**只放行我们明确标记过要给用户看的那一类**(`CadSpecRejectedError`),
 * 其余一律降级成固定话术。作者的**意图**是我们唯一掌握得住的事实,内情的**形状**不是。
 *
 * 三条内容否决(code / 中文 / 路径)保留下来做纵深:标记只说明「作者想给用户看」,
 * 不保证「作者没在里面插进内情」。两层的代价不对称——漏放一句判决只是文案糙,
 * 放过一句内情是把服务器内部结构糊到客户端脸上。
 */
/**
 * 「这份规格/参数被判不合法」——**给用户看的**判决。
 *
 * name 显式钉死:同 `CadRebuildConflictError` / `CadBuildError` 的定式,跨 chunk 可能有
 * 多份类定义,`instanceof` 会失手,判据落在 name 上才稳。
 */
export declare class CadSpecRejectedError extends Error {
    constructor(message: string);
}
/**
 * 这句异常可以原样转述给用户吗?可以就返回那句话,不可以返回 `null`(调用方换固定话术)。
 *
 * 五道门,**每一道都有一条只有它能否决的用例**(见 `verdict.test.ts` 的变异表)——
 * 一道摘掉也不会红的门不是门,是让人以为有人在把门的死代码:
 *  ⓪ 必须真的是 `Error` 实例(挡住手搓的 `{ name, message }` 冒名顶替);
 *  ① 白名单:name 不是 `CadSpecRejectedError` 一律不放 —— 默认拒绝,认得出的才放行;
 *  ② 系统错误的 `code`(ECONNREFUSED / P2002 / ENOENT)一出现就作废;
 *  ③ 必须含中文(空串同样倒在这一条上,所以**不再**单写一个 `!msg` —— 它永远不会红);
 *  ④ 含 URL / 路径 / IPv4 的作废,三种形状各有自己的用例。
 */
export declare function cadVerdictMessage(error: unknown): string | null;
