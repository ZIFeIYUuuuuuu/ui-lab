"""Extract the reviewed local Git snapshot. Run from the UI Lab repo root.

The normal product never invokes this maintenance command. --check reconstructs
the public metadata in memory and compares it to the files used by the app.
"""
import argparse
import hashlib
import json
import re
import subprocess
from collections import defaultdict
from pathlib import Path

REF = "9297122aa6f69938d2fc4a050dd2a86f66e1a889"
UPSTREAM = "knowledge/component-libraries/registry.json"
EXAMPLES = "packages/design-knowledge/src/recipes/examples.ts"
DEST = Path("catalog/decision")
DOCS = [
    "DESIGN_CONSTITUTION", "DESIGN_DECISION_RECORD", "INTERACTION_RECIPE_ENGINE",
    "DESIGN_KNOWLEDGE_MAP", "VISUAL_QUALITY_LOOP", "REFACTORING_UI_BOOK",
    "DESIGN_KNOWLEDGE", "DESIGN_KNOWLEDGE_QUALITY", "KNOWLEDGE_SEARCH",
    "COMPONENT_REGISTRY",
]


def git(*args):
    return subprocess.check_output(["git", *args])


def original(name):
    return git("show", REF + ":" + name)


def group(name):
    return git("ls-tree", "-r", "--name-only", REF, name).decode().splitlines()


def digest(data):
    return hashlib.sha256(data).hexdigest()


def local(name):
    return json.loads(Path(name).read_text())


def require(condition, message):
    if not condition:
        raise ValueError(message)


def norm(text):
    return re.sub(r"[^a-z0-9]+", "", text.lower())


def project_registry(records):
    fields = (
        "id name libraryId category description documentationUrl sourceAccess "
        "sourceAccessReason upstreamVersion sourceCommit lastScannedAt props "
        "variants framework interactionTags sourceFiles"
    ).split()
    registry = {}
    for entry in records:
        item = {key: entry.get(key) for key in fields}
        license = entry["license"]
        item["license"] = license["id"]
        item["licenseStatus"] = entry["licenseStatus"]
        item["evidence"] = [e["url"] for e in license.get("evidence", []) if e.get("url")][:2]
        item["deps"] = [
            dict(name=d["name"], version=d.get("evidenceVersion"),
                 license=d.get("license", {}).get("id"),
                 status=d.get("license", {}).get("status", "UNKNOWN"))
            for d in entry["dependencies"]
        ]
        registry[entry["id"]] = item
    return registry


def fingerprints(base, fields):
    files = {}
    names = [fields["entry"], fields.get("styles"), *fields.get("files", [])]
    for name in dict.fromkeys(names):
        if not name or name.startswith("demo.") or not re.search(r"\.(?:[cm]?[jt]sx?|css|html?)$", name):
            continue
        file = base / name
        require(file.resolve().is_relative_to(base.resolve()) and file.resolve() == file.absolute(), file)
        if file.is_file():
            files[name] = digest(file.read_bytes())
    return files


def policy(row, lookup, rules):
    manifest = Path(row["manifest"])
    require(manifest.resolve().is_relative_to(Path("components").resolve()), manifest)
    component = local(manifest)
    source = component["source"]
    entry = component["files"]["entry"]
    files = fingerprints(manifest.parent, component["files"])
    upstream_name = source.get("upstreamName", "")
    key = (norm(upstream_name.split(" · ")[0]), norm(component["name"]))
    links = lookup.get(key, []) if " · " in upstream_name else []
    related = links[0] if len(links) == 1 else None
    upstream = related["sourceFiles"] if related else []
    same_url = any(source.get("upstreamUrl") == f["url"] for f in upstream)
    match = any(files.get(entry) == f["sha256"] for f in upstream)
    flags = []
    if related:
        if related["sourceAccess"] != "allowed":
            flags.append(related["sourceAccessReason"] or "仅元数据")
        if not same_url:
            flags.append("登记的上游地址或提交不同")
        if not match:
            flags.append("同名候选，入口摘要不一致")
        if same_url and match and not any(
            f["sha256"] == files.get(entry) and f["url"] == source.get("upstreamUrl")
            for f in upstream
        ):
            flags.append("来源与摘要未命中同一个文件")
        if any(d["status"] != "OPEN_SOURCE" for d in related["deps"]):
            flags.append("依赖许可待核对")
    if source["license"] not in ("MIT", "Apache-2.0", "Independent implementation"):
        flags.append("本机许可需独立核对")
    if source.get("type") == "replicated" and source["license"] != "Independent implementation":
        flags.append("复刻来源仅供行为对照")
    if not related and " · " in upstream_name:
        flags.append("未核实对应上游版本")
    if not related and not source.get("upstreamUrl") and source["license"] != "Independent implementation":
        flags.append("缺少上游出处")
    if not files.get(entry):
        flags.append("缺少本机入口")
    knowledge = component.get("knowledgeRefs", {})
    return dict(
        id=component["id"], manifest=row["manifest"], manifestHash=digest(manifest.read_bytes()),
        files=files, entry=entry, related=related["id"] if related else None, match=match,
        sameURL=same_url, flags=flags, dependencies=component.get("runtime", {}).get("dependencies", []),
        source=source, summary=component["summary"], title=component["zhName"], en=component["name"],
        rules=[v for v in knowledge.get("rules", []) if v in rules],
        terms=knowledge.get("motionTerms", []),
    )


def extract_recipes(source, rules):
    # Pinned reviewed data module. Type imports disappear before evaluating its
    # literal constructors. There is no module loader in the evaluation context.
    program = """
    import {stripTypeScriptTypes} from 'node:module';
    import vm from 'node:vm';
    import fs from 'node:fs';
    const data = stripTypeScriptTypes(fs.readFileSync(0,'utf8'))
        .replace('export const recipes','const recipes');
    const options = {timeout:500, contextCodeGeneration:{strings:false,wasm:false}};
    process.stdout.write(vm.runInNewContext(data+';JSON.stringify(recipes)',Object.create(null),options));
    """
    recipes = json.loads(subprocess.check_output(
        ["node", "--input-type=module", "-e", program], input=source
    ))
    require(len(recipes) == 11, "recipe count")
    for recipe in recipes:
        require({recipe["principleId"], recipe["patternId"]} <= rules, recipe["id"])
        machine = recipe["machine"]
        reachable = {machine["initial"]}
        for _ in machine["transitions"]:
            reachable.update(b for a, event, b in machine["transitions"] if a in reachable)
        require(all(a in reachable and event for a, event, b in machine["transitions"]), recipe["id"])
    return recipes


def main(check):
    knowledge = local("catalog/original-data.json")
    require(json.loads(original("knowledge/sources/design-knowledge.json")) == knowledge, "source mismatch")
    rules = {entry["id"] for entry in local("catalog/knowledge-index.json")}
    require(len(rules) == 156, "knowledge count")
    examples = original(EXAMPLES)
    upstream = original(UPSTREAM)
    registry = project_registry(json.loads(upstream)["components"])
    require(len(registry) == 670, "registry count")
    for edge in knowledge["relations"]:
        if edge["kind"] == "registry-example":
            require(edge["to"] in registry, edge["to"])
    lookup = defaultdict(list)
    for item in registry.values():
        lookup[norm(item["libraryId"]), norm(item["name"])].append(item)
    components = {r["id"]: policy(r, lookup, rules) for r in local("components/registry.json")["items"]}
    require(len(components) == 491, "component count")
    require(sum(bool(c["related"]) for c in components.values()) == 160, "crosswalk count")
    docs = group("docs/design-constitution") + ["docs/" + name + ".md" for name in DOCS]
    skills = [s for s in group(".agents/skills") if s.startswith(".agents/skills/ui-lab-")]
    payloads = {name: original(name) for name in docs + skills}
    for name, content in payloads.items():
        file = Path(name)
        require(not file.is_symlink() and file.resolve() == file.absolute(), name)
        if file.exists():
            require(file.read_bytes() == content, "preserve edited " + name)

    def project(name, value):
        # Keep the bytes of an equivalent projection to avoid meaningless
        # changes to existing file digests on a maintenance run.
        key = str(DEST / name)
        file = Path(key)
        require(not file.is_symlink() and file.resolve() == file.absolute(), key)
        if file.exists() and local(file) == value:
            payloads[key] = file.read_bytes()
        else:
            payloads[key] = (json.dumps(value, ensure_ascii=False, separators=(",", ":")) + "\n").encode()

    project("recipes.json", extract_recipes(examples, rules))
    project("components.json", components)
    project("registry.json", registry)
    hashes = {name: digest(content) for name, content in payloads.items()}
    for item in ["catalog/knowledge-index.json", "catalog/relation-graph.json",
                 "workbench/terms/index.json", "components/registry.json"]:
        hashes[item] = digest(Path(item).read_bytes())
    project("resources.json", dict(revision=REF, hashes=hashes, recipeSourceHash=digest(examples),
                                   registryHash=digest(upstream)))
    for name, content in payloads.items():
        file = Path(name)
        if file.exists() and file.read_bytes() == content:
            continue
        require(not check, "missing or changed: " + name)
        file.parent.mkdir(parents=True, exist_ok=True)
        file.write_bytes(content)
    print("Verified", REF, len(payloads), "project files,", len(components), "components")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true")
    main(parser.parse_args().check)
