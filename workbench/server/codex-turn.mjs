// Each job owns an ephemeral thread. Never proxy model tools to the desktop,
// or emit raw reasoning, echoed prompts, account details or command payloads.
export async function runCodexTurn(rpc, request, signal, report) {
  signal.throwIfAborted();
  const { cwd, model, effort, instructions, prompt, schema } = request;
  const frames = request.visualFrames ?? [];
  if (
    !Array.isArray(frames) ||
    frames.length > 12 ||
    frames.some(
      (url) =>
        typeof url !== "string" ||
        url.length > 2900000 ||
        !/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(url),
    ) ||
    frames.reduce((total, item) => total + item.length, 0) > 10500000
  )
    throw Error("视觉评审只接受本机遮蔽后的有限 JPEG 画面");
  const start = await rpc.call("thread/start", {
    cwd,
    runtimeWorkspaceRoots: [cwd],
    ephemeral: true,
    environments: [],
    sandbox: "read-only",
    approvalPolicy: "never",
    developerInstructions: instructions,
    ...(model ? { model, allowProviderModelFallback: false } : {}),
    config: { web_search: "disabled", project_doc_max_bytes: 0 },
  });
  const threadId = start.thread.id;
  let turnId,
    final = "",
    buffer = "",
    lastProgress = 0,
    finished = false;
  const result = Promise.withResolvers();
  // A very early close notification can precede the response to turn/start.
  result.promise.catch(() => {});
  const emit = (stage, extra = {}) =>
    report({ stage, threadId, turnId, model: start.model, ...extra });
  emit("thread");
  let sent = false;
  const interrupt = async () => {
    if (!turnId || finished || sent) return;
    sent = true;
    emit("interrupting");
    try {
      await rpc.call("turn/interrupt", { threadId, turnId });
      emit("interrupted");
      result.reject(new Error("已取消"));
    } catch {
      result.reject(new Error("取消时会话已断开"));
    }
  };
  const listener = (method, params) => {
    if (finished) return;
    if (method === "disconnect") {
      result.reject(new Error("Codex 连接已断开"));
      return;
    }
    if (params.threadId !== threadId) return;
    if (params.turnId && turnId && params.turnId !== turnId) return;
    switch (method) {
      case "turn/started":
        turnId = params.turn?.id;
        emit("started");
        if (signal.aborted) void interrupt();
        break;
      case "item/started":
        if (
          [
            "commandExecution",
            "fileChange",
            "mcpToolCall",
            "webSearch",
            "collabAgentToolCall",
          ].includes(params.item?.type)
        ) {
          void interrupt();
          result.reject(new Error("模型请求了协议以外的工具，已停止本版"));
        }
        break;
      case "item/agentMessage/delta":
        buffer += params.delta;
        if (buffer.length > 250000) {
          void interrupt();
          result.reject(new Error("源码答复过大"));
          break;
        }
        if (Date.now() - lastProgress > 750) {
          lastProgress = Date.now();
          emit("stream", { chars: buffer.length });
        }
        break;
      case "item/completed":
        if (
          params.item?.type === "agentMessage" &&
          params.item.phase !== "commentary"
        )
          final = params.item.text;
        break;
      case "thread/tokenUsage/updated": {
        const stats = params.tokenUsage?.total;
        if (stats)
          emit("usage", {
            tokens: stats.totalTokens,
            input: stats.inputTokens,
            output: stats.outputTokens,
          });
        break;
      }
      case "error":
        if (params.willRetry) emit("reconnecting");
        else emit("error");
        break;
      case "turn/completed": {
        const turn = params.turn;
        if (turn.id !== turnId && turnId) return;
        turnId = turn.id;
        if (turn.status !== "completed") {
          emit(turn.status === "interrupted" ? "cancelled" : "failed");
          result.reject(
            new Error(
              turn.status === "interrupted"
                ? "已取消"
                : "Codex 生成未完成，请检查模型和网络",
            ),
          );
          break;
        }
        const item = turn.items?.findLast(
          (row) => row.type === "agentMessage" && row.phase !== "commentary",
        );
        emit("completed", { chars: (item?.text || final || buffer).length });
        result.resolve(item?.text || final || buffer);
        break;
      }
    }
  };
  const unsubscribe = rpc.subscribe(listener);
  signal.addEventListener("abort", interrupt, { once: true });
  const timer = setTimeout(() => {
    void interrupt();
    result.reject(new Error("Codex 生成超时，可以重试"));
  }, 600000);
  try {
    signal.throwIfAborted();
    const response = await rpc.call("turn/start", {
      threadId,
      input: [
        { type: "text", text: prompt, text_elements: [] },
        ...frames.map((url) => ({ type: "image", url })),
      ],
      cwd,
      approvalPolicy: "never",
      sandboxPolicy: { type: "readOnly", networkAccess: false },
      environments: [],
      outputSchema: schema,
      ...(effort ? { effort } : {}),
    });
    turnId = response.turn.id;
    if (signal.aborted) void interrupt();
    const text = await result.promise;
    signal.throwIfAborted();
    let content;
    try {
      content = JSON.parse(text);
    } catch {
      throw Error("Codex 未返回有效结构化源码");
    }
    return { content, threadId, turnId, model: start.model };
  } finally {
    finished = true;
    clearTimeout(timer);
    signal.removeEventListener("abort", interrupt);
    unsubscribe();
    void rpc.call("thread/unsubscribe", { threadId }).catch(() => {});
  }
}
