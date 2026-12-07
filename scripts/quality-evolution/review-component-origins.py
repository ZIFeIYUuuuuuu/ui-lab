"""Document the provenance of each recommended task and its pairwise audit."""
import json
from html import escape
from pathlib import Path

dest = Path("reports/component-similarity")
ledger = json.loads(Path("reports/component-interactions/ledger.json").read_text())
def load(name):
    return json.loads((dest / name).read_text())

index = json.loads(Path("catalog/knowledge-index.json").read_text())
rows = []
keys = set()
for entry, row in zip(index, ledger, strict=True):
    core = json.loads(Path(entry["manifestPath"]).read_text())["coreComponent"]
    stock = core["stock"]
    assert stock in row["bindings"], (entry["id"], stock)
    module, export = stock.split("#")
    package = "/".join(module.split("/")[:2]) if module.startswith("@") else module.split("/")[0]
    key = package, export
    assert key not in keys, key
    keys.add(key)
    rows.append({**row, "origin": "外部成品组件", "stock": stock, "evidence": core["stockEvidence"]})

def h(x): return escape(str(x))
(dest/"origins.json").write_text(json.dumps(rows,ensure_ascii=False,indent=2)+"\n")
syntax=load("syntax.json")
outlines=load("outlines.json")
assert len(syntax)==len(outlines)==156*155//2
assert [(r["a"],r["b"]) for r in syntax]==[(r["a"],r["b"]) for r in outlines]
scores = [(metric, max(data, key=lambda p:p[metric]), sum(p[metric] > .8 for p in data))
          for metric,data in [("core",syntax),("reachable",syntax),("outline",outlines)]]
score_names = {"core":"核心函数语法","reachable":"核心及其调用的本地函数语法","outline":"推荐示例初始轮廓"}
stats = "".join(f'<li>{score_names[k]}：最高 {p[k]:.2%}（第 {p["a"]}、{p["b"]} 条），超过 80% 共 {n} 对。</li>' for k,p,n in scores)
table = "".join(f'<tr><td><a href="/#/knowledge/{h(r["id"])}">{r["number"]}. {h(r["title"])}</a></td><td>{h(r["stock"])}</td><td>{h(r["evidence"])}</td><td>{h(r["operation"])}</td></tr>' for r in rows)
(dest/"index.html").write_text(f'''<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>成品来源与相似度核查</title><style>body{{font:16px/1.6 system-ui;max-width:1100px;margin:auto;padding:24px}}a{{color:#176647}}td,th{{padding:8px;text-align:left;border-bottom:1px solid #ccc;vertical-align:top}}.scroll{{overflow:auto}}</style><a href="/">知识目录</a><h1>成品来源与相似度核查</h1><p>{len(keys)} 个不同的外部组件，各有对应源码引用。推荐与反例共用该条规则的核心组件。</p><h2>12,090 组两两比较</h2><ul>{stats}</ul><p>源码比较移除标识符、文案、数值、类名和内联样式，对语法节点的五元组计算 Dice 系数。视觉比较采用 Chrome 960 × 800 视口，对推荐示例初始截图计算水平和垂直边缘的重合率。展开后的外观和任务含义需要结合实际操作判断。</p><p><a href="syntax.json">源码分数</a> · <a href="outlines.json">首屏分数</a> · <a href="entry-comparison.png">最高首屏相似度的两张原图</a> · <a href="origins.json">组件来源</a> · <a href="../component-interactions/index.html">交互验收</a></p><div class="scroll"><table><tr><th>规则</th><th>成品组件</th><th>来源依据</th><th>实际操作</th></tr>{table}</table></div></html>''')
