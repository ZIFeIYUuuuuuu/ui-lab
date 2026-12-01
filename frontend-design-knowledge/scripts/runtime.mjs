import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
const bundled=path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node');
// ChatGPT.app 的 hardened Node 不能加载不同签名的 Rollup 原生模块。
export const runtime=process.env.DESIGN_KNOWLEDGE_NODE||(process.platform==='darwin'&&process.execPath.includes('/ChatGPT.app/')&&fs.existsSync(bundled)?bundled:process.execPath);
