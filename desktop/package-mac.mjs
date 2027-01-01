// Local launcher. The component catalog, tooling and pnpm dependencies stay in
// this checkout. Nothing gets installed globally or submitted for notarization.
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

if (process.platform !== "darwin")
  throw Error("Only macOS builds are supported");
const root = fileURLToPath(new URL(".", import.meta.url));
const require = createRequire(import.meta.url);
const electron = path.dirname(require.resolve("electron/package.json"));
const dist = path.join(root, "dist");
const source = path.join(electron, "dist", "Electron.app");
if (!fs.existsSync(source))
  execFileSync(process.execPath, [path.join(electron, "install.js")], {
    stdio: "inherit",
  });
const output = path.join(dist, "UI Lab.app");
const dir = fs.mkdtempSync(path.join(dist, ".pack-"));
const app = path.join(dir, "UI Lab.app");
const contents = path.join(app, "Contents");
const resources = path.join(contents, "Resources");
const info = path.join(contents, "Info.plist");
const id = "local.uilab.workbench";
const command = (bin, ...args) =>
  execFileSync(bin, args, { encoding: "utf8" }).trim();
const version = require("./package.json").version;
try {
  command("/bin/cp", "-cR", source, app);
  for (const [key, value] of Object.entries({
    CFBundleIdentifier: id,
    CFBundleName: "UI Lab",
    CFBundleDisplayName: "UI Lab",
    CFBundleExecutable: "UI Lab",
    CFBundleIconFile: "ui-lab.icns",
    CFBundleVersion: version,
    CFBundleShortVersionString: version,
  })) {
    command("/usr/bin/plutil", "-replace", key, "-string", value, info);
  }
  fs.renameSync(
    path.join(contents, "MacOS/Electron"),
    path.join(contents, "MacOS/UI Lab"),
  );
  fs.unlinkSync(path.join(resources, "default_app.asar"));
  const iconset = path.join(dir, "UI-Lab.iconset");
  fs.mkdirSync(iconset);
  for (const side of [16, 32, 128, 256, 512])
    for (const scale of [1, 2]) {
      const size = String(side * scale);
      const name =
        "icon_" + side + "x" + side + (scale === 2 ? "@2x" : "") + ".png";
      command(
        "/usr/bin/sips",
        "-z",
        size,
        size,
        path.join(root, "../workbench/mark.png"),
        "--out",
        path.join(iconset, name),
      );
    }
  command(
    "/usr/bin/iconutil",
    "-c",
    "icns",
    iconset,
    "-o",
    path.join(resources, "ui-lab.icns"),
  );
  const entry = path.join(resources, "app");
  fs.mkdirSync(entry);
  fs.writeFileSync(
    path.join(entry, "package.json"),
    JSON.stringify({
      name: "ui-lab",
      productName: "UI Lab",
      version,
      main: "index.js",
      type: "module",
    }),
  );
  fs.writeFileSync(
    path.join(entry, "index.js"),
    'import "../../../../main/index.js";\n',
  );
  for (const file of ["LICENSE", "LICENSES.chromium.html"])
    fs.copyFileSync(
      path.join(electron, "dist", file),
      path.join(resources, file),
    );
  command("/usr/bin/codesign", "--force", "--sign", "-", app);
  command("/usr/bin/codesign", "--verify", app);
  if (fs.existsSync(output)) {
    const existing = command(
      "/usr/bin/plutil",
      "-extract",
      "CFBundleIdentifier",
      "raw",
      path.join(output, "Contents/Info.plist"),
    );
    if (existing !== id || fs.lstatSync(output).isSymbolicLink())
      throw Error("已有同名应用，拒绝覆盖");
    fs.renameSync(output, path.join(dir, "previous.app"));
  }
  try {
    fs.renameSync(app, output);
  } catch (error) {
    if (fs.existsSync(path.join(dir, "previous.app")))
      fs.renameSync(path.join(dir, "previous.app"), output);
    throw error;
  }
  console.log("Local UI Lab launcher", output);
} finally {
  if (!fs.existsSync(path.join(dir, "previous.app")) || fs.existsSync(output))
    fs.rmSync(dir, { recursive: true, force: true });
}
