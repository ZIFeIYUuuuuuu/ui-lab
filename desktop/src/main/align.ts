import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { bytesAt } from "./trees";
import { sha, temporary, processEnvironment } from "./paths";
import { checkPublic } from "./structure";
export function alignFile(
  dir: string,
  archive: string,
  index: number,
  name: string,
  incoming: string,
  stamp?: string,
) {
  const current = bytesAt(dir, name);
  const old = path.join(archive, index + ".base");
  if (!stamp) throw Error("此旧版本没有基线快照，请先恢复原基线");
  if ((current ? sha(current) : "absent") === stamp) return incoming;
  if (current && sha(current) === sha(incoming)) return incoming;
  if (!current || stamp === "absent")
    throw Error("新增或删除文件存在冲突，保留双方 · " + name);
  const ancestor = fs.readFileSync(old);
  if (sha(ancestor) !== stamp) throw Error("历史基线摘要不一致");
  checkPublic(current.toString("utf8"));
  const scratch = fs.mkdtempSync(path.join(temporary, "align-"));
  try {
    const names = [current, ancestor, incoming].map((v, i) => {
      const file = path.join(scratch, String(i));
      fs.writeFileSync(file, v, { mode: 0o600, flag: "wx" });
      return file;
    });
    const result = spawnSync(
      "/usr/bin/git",
      ["merge-file", "--stdout", "--", ...names],
      {
        timeout: 9000,
        encoding: "utf8",
        env: processEnvironment(),
        maxBuffer: 3 * 1024 * 1024,
      },
    );
    if (result.status !== 0)
      throw Error("同一处已变化，无法自动对齐，保留双方 · " + name);
    return checkPublic(result.stdout);
  } finally {
    fs.rmSync(scratch, { recursive: true, force: true });
  }
}
