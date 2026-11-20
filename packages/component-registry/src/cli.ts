import { parseArgs } from "node:util";
import { getComponent, listLibraries, readComponentSource, searchComponents } from "./index.ts";

const [, , command, ...args] = process.argv;
const { positionals: [value], values } = parseArgs({
  args, allowPositionals: true,
  options: {
    library: { type: "string" },
    category: { type: "string" },
    capability: { type: "string", multiple: true },
  },
});

switch (command) {
  case "libraries":
    console.log(JSON.stringify(listLibraries(), null, 2));
    break;
  case "search":
    console.log(JSON.stringify(searchComponents({
      query: value, libraryId: values.library, category: values.category, capabilities: values.capability,
    }).map(({ id, name, description, licenseStatus, sourceAccess, documentationUrl }) =>
      ({ id, name, description, licenseStatus, sourceAccess, documentationUrl })), null, 2));
    break;
  case "get":
    if (!value) throw new Error("Supply a component ID.");
    console.log(JSON.stringify(getComponent(value) ?? { status: "not-found" }, null, 2));
    break;
  case "source":
    if (!value) throw new Error("Supply a component ID.");
    console.log(JSON.stringify(await readComponentSource(value), null, 2));
    break;
  default:
    console.log("组件注册表：libraries、search [查询]、get <组件 ID>、source <组件 ID>");
    if (command) process.exitCode = 2;
}
