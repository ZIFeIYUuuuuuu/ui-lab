import { randomBytes } from "node:crypto";
import { createServer, type Server } from "node:http";
import { once } from "node:events";
import { readFileSync } from "node:fs";
import path from "node:path";
import { z } from "zod";
import { bundle } from "./paths";
import { writeNote, type CanvasData, type Feedback } from "../shared/notes";
const request = z
  .object({
    id: z.string().uuid(),
    name: z.string().trim().min(1).max(20),
    epoch: z.number().int(),
    action: writeNote.optional(),
  })
  .strict();
const headers = {
  "Content-Security-Policy":
    "default-src 'none'; connect-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
  "X-Content-Type-Options": "nosniff",
  "Cache-Control": "no-store",
  "Referrer-Policy": "no-referrer",
  "Cross-Origin-Resource-Policy": "same-origin",
};
// No host proxy, Electron bridge, source files, or general command transport.
export class Visitors {
  private server?: Server;
  private timeout?: NodeJS.Timeout;
  url = "";
  expires = 0;
  constructor(
    private sync: (
      id: string,
      name: string,
      epoch: number,
      action?: Feedback,
    ) => CanvasData & { image?: string },
    private expire: () => void,
  ) {}
  async start() {
    this.stop();
    const invite = randomBytes(32).toString("hex");
    const assets = new Map(
      ["index.html", "app.js", "app.css"].map((name) => [
        "/" + (name === "index.html" ? "" : name),
        readFileSync(path.join(bundle, "../walkthrough", name)),
      ]),
    );
    let address = "";
    const server = createServer(async (req, res) => {
      const deny = () => res.writeHead(403, headers).end();
      if (this.server !== server || req.headers.host !== address || !req.url)
        return deny();
      const file = assets.get(req.url);
      if (req.method === "GET" && file) {
        res.writeHead(200, {
          ...headers,
          "Content-Type":
            (req.url === "/"
              ? "text/html"
              : req.url.endsWith(".css")
                ? "text/css"
                : "text/javascript") + ";charset=utf-8",
        });
        return res.end(file);
      }
      if (
        req.url !== "/room" ||
        req.method !== "POST" ||
        req.headers.origin !== "http://" + address ||
        req.headers["x-ui-review"] !== invite ||
        req.headers["content-type"] !== "application/json"
      )
        return deny();
      try {
        let size = 0;
        const chunks: Buffer[] = [];
        for await (const chunk of req) {
          size += chunk.length;
          if (size > 12000) return deny();
          chunks.push(chunk);
        }
        if (this.server !== server || Date.now() > this.expires) return deny();
        const { id, name, epoch, action } = request.parse(
          JSON.parse(Buffer.concat(chunks).toString()),
        );
        const payload = this.sync(id, name, epoch, action);
        res.writeHead(200, { ...headers, "Content-Type": "application/json" });
        res.end(JSON.stringify(payload));
      } catch {
        res.writeHead(409, headers).end();
      }
    });
    this.server = server;
    server.maxConnections = 32;
    server.requestTimeout = 8000;
    server.listen(0, "127.0.0.1");
    await once(server, "listening");
    const info = server.address();
    if (!info || typeof info === "string") throw Error("本机评审服务未启动");
    address = "127.0.0.1:" + info.port;
    this.url = "http://" + address + "/#" + invite;
    this.expires = Date.now() + 7200000;
    this.timeout = setTimeout(() => {
      this.stop();
      this.expire();
    }, 7200000);
  }
  stop() {
    clearTimeout(this.timeout);
    this.url = "";
    this.expires = 0;
    this.server?.close();
    this.server?.closeAllConnections();
    this.server = undefined;
  }
}
