import fs from 'node:fs';
import path from 'node:path';

const cache = new Map();
function json(file) {
  const stat = fs.statSync(file);
  const stamp = [stat.ino, stat.ctimeMs, stat.size].join('/');
  if (cache.get(file)?.stamp !== stamp)
    cache.set(file, { stamp, data: JSON.parse(fs.readFileSync(file, 'utf8')) });
  return cache.get(file).data;
}
function entries() {
  return json('components/registry.json').items;
}
function describe(entry) {
  const m = json(entry.manifest);
  const demo = '/' + path.join(path.dirname(entry.manifest), m.files.demo || "demo.html");
  const { id, name, zhName, summary, category, secondaryCategories = [], tier = "production", source, files, knowledgeRefs = { rules: [], motionTerms: [] } } = m;
  return { id, name, zhName, summary, category, secondaryCategories, tier, source, files: { files: [], demo: "demo.html", ...files }, demo, tokens: m.runtime?.tokens || [], knowledgeRefs, featured: entry.featured === true };
}
export function catalog() {
  const { groups, categories } = json('components/categories.json');
  return { groups, categories, items: entries().map(describe) };
}
export function reference(id) {
  const entry = entries().find(row => row.id === id);
  if (!entry) throw Error('参考组件不存在');
  const item = describe(entry), manifest = json(entry.manifest);
  const styles = manifest.files.styles ? fs.readFileSync(path.join(path.dirname(entry.manifest), manifest.files.styles)) : Buffer.alloc(0);
  return { id, zhName: item.zhName, category: item.category, demo: item.demo, manifest,
    styles: styles.subarray(0, 4096).toString('utf8'), knowledgeRefs: item.knowledgeRefs };
}
export function choicesFrom(ref, area, caption) {
  const declarations = new Map();
  const tokens = new Map([...fs.readFileSync('components/tokens.css','utf8').split('}')[0].matchAll(/(--[\w-]+):\s*([^;{}]+);/g)].map(m => [m[1],m[2].trim()]));
  // Prefer the component's visible material over the surrounding demo stage.
  const preferred = {
    'liquid-glass/floating-dock': ['.floating-dock-stage[data-renderer="canvas2d"] nav', '.floating-dock-nav'],
    'button/hover-fill-action': ['.hf-action[data-variant="primary"]'],
    'card/spotlight-bento-card': ['.spot-grid article:after', '.spot-grid article'],
  }[ref.id] || [];
  const blocks = [...ref.styles.matchAll(/([^{}]+)\{([^{}]*)}/g)];
  const styles = preferred.map(selector => {
    const block = blocks.find(([_, selectors]) => selectors.trim() === selector);
    return block ? '{' + block[2] + '}' : '';
  }).join('') + ref.styles;
  for (const match of styles.matchAll(/(?:^|[;{])\s*([\w-]+)\s*:\s*([^;{}]+)(?=;|})/g)) {
    let [, key, value] = match;
    value = value.trim().replace(/\s+/g,' ').replace(/var\((--[\w-]+)(?:,\s*([^()]+))?\)/g,(raw,name,fallback)=>tokens.get(name) || fallback || raw);
    if (key === 'background' && /^(#|rgba?\(|hsla?\()/.test(value)) key = 'background-color';
    if (!['background-color','border-radius','box-shadow','color','font-weight','font-family','gap','padding','border-color','font-size','letter-spacing'].includes(key)) continue;
    if (/var\(|url\(|[;{}@<>\\!]|^(transparent|inherit|none|0)$/i.test(value) || value.length > 150) continue;
    if (!declarations.has(key)) declarations.set(key, [key.startsWith('font') || key==='color' ? caption : area,key,value]);
  }
  const priority = ['background-color','color','border-radius','box-shadow'];
  return [...priority.map(key=>declarations.get(key)).filter(Boolean), ...[...declarations.values()].filter(([,key])=>!priority.includes(key))];
}
