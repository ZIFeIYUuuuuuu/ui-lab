import { componentScenes } from '../../components/_shared/scenes.js';
import fs from 'node:fs';
import path from 'node:path';
import { parse } from '@babel/parser';

const cache = new Map();
function cached(file, transform = JSON.parse) {
  const stat = fs.statSync(file, {throwIfNoEntry: false});
  if (!stat) return null;
  const stamp = [stat.ino, stat.ctimeMs, stat.size].join('/');
  if (cache.get(file)?.stamp !== stamp)
    cache.set(file, { stamp, data: transform(fs.readFileSync(file, 'utf8')) });
  return cache.get(file).data;
}
function entries() {
  return cached('components/registry.json').items;
}

function variables(css) {
  return Object.fromEntries([...css.matchAll(/(--[\w-]+):\s*([^;{}]+);/g)].map(m => [m[1],m[2].trim()]));
}
const tokens = {
  ...variables(fs.readFileSync('components/tokens.css', 'utf8').split('}')[0]),
  ...variables(fs.readFileSync('components/_shared/tailwind-stage.css', 'utf8')),
  ...variables(fs.readFileSync(new URL(import.meta.resolve('tailwindcss/theme.css')), 'utf8')),
};
const rgbHex = channels => '#' + channels.map(n => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2,'0')).join('');

// Tailwind 4 defines its palette in OKLCH. Convert the theme once to sRGB for
// both the CSS we apply and the luminance check (including out-of-gamut colors).
for (const [name,value] of Object.entries(tokens)) {
  const match = value.match(/^oklch\(([\d.]+)% ([\d.]+) ([\d.]+)\)$/);
  if (!match) continue;
  const [,lightness,chroma,hue] = match.map(Number);
  const a = chroma * Math.cos(hue * Math.PI / 180), b = chroma * Math.sin(hue * Math.PI / 180);
  const l = (lightness/100 + .3963377774*a + .2158037573*b)**3;
  const m = (lightness/100 - .1055613458*a - .0638541728*b)**3;
  const s = (lightness/100 - .0894841775*a - 1.291485548*b)**3;
  tokens[name] = rgbHex([
    4.0767416621*l - 3.3077115913*m + .2309699292*s,
    -1.2684380046*l + 2.6097574011*m - .3413193965*s,
    -.0041960863*l - .7034186147*m + 1.707614701*s,
  ].map(c => 255 * (c <= .0031308 ? 12.92*c : 1.055*c**(1/2.4) - .055)));
}

function color(value) {
  if (!value) return;
  if (value === 'white' || value === 'black') return value === 'white' ? '#ffffff' : '#000000';
  if (/^#[\da-f]{3,4}$/i.test(value)) return '#' + [...value.slice(1)].map(c => c+c).join('');
  if (/^#[\da-f]{6}([\da-f]{2})?$/i.test(value)) return value;
  const rgb = value.match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,/\s]+([\d.]+)(%?))?\s*\)$/i);
  if (rgb) return rgbHex([...rgb.slice(1,4), ...(rgb[4] ? [rgb[4]*(rgb[5] ? 2.55 : 255)] : [])]);
}
function channels(hex) {
  return hex.slice(1,7).match(/../g).map(x => parseInt(x,16));
}
function composite(hex, backdrop) {
  if (hex.length === 7) return hex;
  const alpha = parseInt(hex.slice(7),16)/255, base = channels(backdrop);
  return rgbHex(channels(hex).map((x,i) => x*alpha + base[i]*(1-alpha)));
}
function luminance(hex) {
  const [r,g,b] = channels(hex).map(n => n/255).map(c => c <= .04045 ? c/12.92 : ((c+.055)/1.055)**2.4);
  return .2126*r + .7152*g + .0722*b;
}
export function contrastRatio(surface, ink) {
  const a = luminance(surface), b = luminance(ink);
  return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
}
export function readableInk(surface, preferred) {
  return [preferred, '#1f1f1f', '#041e49', '#ffffff', '#000000']
    .find(ink => ink && contrastRatio(surface,ink) >= 4.5);
}

const properties = ['background-color','color','border-radius','box-shadow','font-weight','font-family','gap','padding','border-color','font-size','letter-spacing'];
function declaration(block,key,raw) {
  if (key === 'background') key = 'background-color';
  if (!properties.includes(key) || typeof raw !== 'string' || !raw) return;
  let value = raw.trim().replace(/\s+/g,' ').replace(/var\((--[\w-]+)(?:,\s*([^()]+))?\)/g,
    (match,name,fallback) => tokens[name] || fallback || match);
  if (key.endsWith('color')) value = color(value);
  if (!value || /var\(|url\s*\(|[;{}@<>\\!]|^(transparent|inherit|none|0)$/i.test(value) || value.length > 150) return;
  block[key] = value;
}
function cssBlocks(css) {
  const blocks = [];
  for (const [,selector,body] of css.replace(/\/\*[\s\S]*?\*\//g,'').matchAll(/([^{}]+)\{([^{}]*)}/g)) {
    const block = {selector:selector.trim()};
    for (const [,key,value] of body.matchAll(/(?:^|;)\s*([\w-]+)\s*:\s*([^;{}]+)/g)) declaration(block,key,value);
    if (Object.keys(block).length > 1) blocks.push(block);
  }
  return blocks;
}
// Published local versions append one !important declaration per rule.
export function savedSurface(css, selector) {
  const blocks = cssBlocks(css.replace(/!important\b/gi,''));
  return blocks.findLast(block => block.selector === selector && block['background-color'])?.['background-color'];
}

const aliases = {background:'surface',foreground:'ink',brand:'primary',muted:'container','muted-foreground':'muted','primary-foreground':'surface'};
function utilities(block, text) {
  const weights = {normal:'400',medium:'500',semibold:'600',bold:'700',extrabold:'800',black:'900'};
  for (const utility of text.split(/\s+/)) {
    const match = utility.match(/^(bg|text|border|rounded|shadow|font)(?:-(.+))?$/);
    if (!match) continue;
    const [,type,suffix=''] = match;
    const literal = suffix.match(/^\[(.+)\]$/)?.[1].replaceAll('_',' ');
    if (type === 'font') {
      declaration(block, 'font-weight', weights[suffix]);
    } else if (type === 'rounded') {
      const radius = suffix === 'full' ? '9999px' : literal || tokens['--radius-'+(suffix || 'sm')];
      if (/^[.\d]+(px|rem|%)$/.test(radius)) declaration(block,'border-radius',radius);
    } else if (type === 'shadow') {
      declaration(block,'box-shadow',literal || tokens['--shadow-'+(suffix || 'sm')]);
    } else {
      if (!suffix) continue;
      const name = suffix.match(/^\((--gm-[\w-]+)\)$/)?.[1] || '--gm-'+(aliases[suffix] || suffix);
      const value = literal || tokens['--color-'+suffix] || tokens[name];
      declaration(block,{bg:'background-color',text:'color',border:'border-color'}[type],value);
    }
  }
}

// Parse literals only. Do not run component code or join classes from different
// elements or conditional branches into a foreground/background pair.
function entryBlocks(source) {
  const blocks = [];
  let ast;
  try {
    ast = parse(source, {sourceType:'module',plugins:['jsx','typescript'],attachComment:false});
  } catch (error) {
    if (error instanceof SyntaxError) return null;
    throw error;
  }
  let accent;
  function visit(node) {
    if (!node?.type) return;
    const block = {};
    if (node.type === 'StringLiteral' || node.type === 'TemplateElement') {
      const text = node.type === 'StringLiteral' ? node.value : node.value.raw;
      if (text.length > 16384) return;
      if (text.includes('{') && text.includes(':')) blocks.push(...cssBlocks(text));
      if (/(?:bg-|text-|rounded|shadow|font-)/.test(text)) {
        utilities(block,text);
        if (Object.keys(block).length && /\babsolute\b/.test(text)) block.overlay = true;
      }
      if (/^#[\da-f]{6}$/i.test(text) && !accent) accent = text;
    } else if (node.type === 'ObjectExpression') {
      for (const prop of node.properties) {
        if (prop.type !== 'ObjectProperty' || prop.computed) continue;
        const key = (prop.key.name || prop.key.value || '').toString().replace(/[A-Z]/g,c => '-'+c.toLowerCase());
        const value = prop.value;
        if (value.type === 'StringLiteral') declaration(block,key,value.value);
        if (key === 'border-radius' && value.type === 'NumericLiteral') declaration(block,key,value.value+'px');
      }
    }
    if (Object.keys(block).length) blocks.push(block);
    for (const child of Object.values(node)) {
      if (Array.isArray(child)) child.forEach(visit);
      else if (child?.type) visit(child);
    }
  }
  visit(ast.program);
  return {blocks,accent};
}

const preferred = {
  'liquid-glass/floating-dock': ['.floating-dock-stage[data-renderer="canvas2d"] nav', '.floating-dock-nav'],
  'button/hover-fill-action': ['.hf-action[data-variant="primary"]'],
  'card/spotlight-bento-card': ['.spot-grid article:after', '.spot-grid article'],
};
function score(block,selectors) {
  const index = selectors.indexOf(block.selector);
  if (index >= 0) return 100-index;
  const stage = /^(body|html|:root|main|header|\*)$/.test(block.selector);
  const state = /:(hover|focus|active|disabled|before|after)/.test(block.selector);
  return (block['background-color'] ? 5 : 0) + (block.color ? 2 : 0)
    + (block['border-radius'] ? 2 : 0) + (block['box-shadow'] ? 3 : 0)
    - (stage || state || block.overlay ? 10 : 0);
}
function extract(id,blocks,stage,entryAccent) {
  if (!blocks.length && !stage) return null;
  const selectors = preferred[id] || [];
  const ranked = [...blocks].sort((a,b) => score(b,selectors)-score(a,selectors));
  const primary = ranked.find(b => b['background-color']) || ranked[0] || {};
  const dark = stage === 'dark';
  const background = dark ? '#101624' : stage ? tokens['--gm-bg'] : tokens['--ui-bg'];
  const surface = composite(primary['background-color'] || (dark ? background : stage ? tokens['--gm-surface'] : background),background);
  const original = primary.color || (dark ? '#edf2ff' : stage ? tokens['--gm-ink'] : tokens['--ui-fg']);
  const ink = readableInk(surface, composite(original,surface));
  // Secondary accents never supply the text color for the chosen surface.
  const accent = ranked.flatMap(b => [b['background-color'],b.color,b['border-color']])
    .find(c => c && Math.max(...channels(c))-Math.min(...channels(c)) > 65) || entryAccent || tokens[stage ? '--gm-primary' : '--ui-accent'];
  const declarations = {};
  if (primary['background-color'] || primary.color || stage) {
    declarations['background-color'] = surface;
    declarations.color = ink;
  }
  for (const key of properties.slice(2)) {
    const value = primary[key] || ranked.find(b => b[key])?.[key];
    if (value) declarations[key] = value;
  }
  if (stage && !declarations['border-color'] && accent !== surface) declarations['border-color'] = accent;
  if (!Object.keys(declarations).length) return null;
  return {source:stage ? (blocks.length || entryAccent ? 'entry' : 'stage') : 'css', stage,
    stageColors:!!stage && !primary['background-color'], selector:primary.selector,
    background, surface, ink, accent, declarations};
}

function inspect(entry) {
  const manifest = cached(entry.manifest), dir = path.dirname(entry.manifest);
  const {id, files} = manifest;
  const demoPath = path.join(dir,files.demo || 'demo.html');
  const demo = cached(demoPath, html => ({
    stage: /tailwind-stage\.css/.test(html) ? (/stage\s*:\s*["']dark["']/.test(html) ? 'dark' : 'light') : null,
  }));
  let styles = '', styleReference = null;
  if (files.styles) {
    const css = cached(path.join(dir,files.styles), text => ({text, blocks:cssBlocks(text)}));
    if (css) {
      styles = css.text.slice(0,4096);
      styleReference = extract(id,css.blocks,null);
    }
  } else if (files.entry) {
    const parsed = cached(path.join(dir,files.entry), entryBlocks);
    if (parsed) styleReference = extract(id,parsed.blocks,demo?.stage,parsed.accent);
    if (styleReference) styles = '.reference { '+Object.entries(styleReference.declarations)
      .map(([key,value]) => key+': '+value+';').join(' ')+' }';
  }
  return {manifest, demo:'/'+demoPath, preview:!!demo, styleReference, styles};
}
function describe(entry) {
  const {manifest:m,demo,preview,styleReference} = inspect(entry);
  const scenes = componentScenes(m);
  const { id, name, zhName, summary, category, secondaryCategories = [], tier = 'production', source, files, knowledgeRefs = { rules: [], motionTerms: [] } } = m;
  return { id, name, zhName, summary, category, secondaryCategories, tier, source, files: { files: [], demo: 'demo.html', ...files }, demo, tokens: m.runtime?.tokens || [], knowledgeRefs, featured: entry.featured === true,
    scene: scenes[0], scenes, capabilities:{preview,styleReference:!!styleReference}, styleSource:styleReference?.source, stageColors:styleReference?.stageColors };
}
export function catalog() {
  const { groups, categories } = cached('components/categories.json');
  return { groups, categories, items: entries().map(describe) };
}
function sourceExcerpt(entry, manifest) {
  const name = manifest.files.entry;
  if (!name) return null;
  const directory = path.resolve(path.dirname(entry.manifest));
  const file = fs.realpathSync(path.resolve(directory, name));
  if (!directory.startsWith(path.resolve('components') + path.sep) ||
      !file.startsWith(directory + path.sep) || !/\.(?:[jt]sx?|html?)$/i.test(file))
    throw Error('参考组件入口不在组件目录中或格式不支持');
  const source = fs.readFileSync(file, 'utf8');
  const truncated = source.length > 6144;
  let code = source;
  if (truncated) {
    const render = source.search(/export default|return\s*\(?\s*<|onPointerMove|addEventListener/);
    const start = Math.max(0, Math.min(render - 512, source.length - 4096));
    const end = start + 4096;
    code = [source.slice(0, Math.min(960, start)), source.slice(start, end),
      source.slice(Math.max(end, source.length - 960))].filter(Boolean).join('\n…\n');
  }
  return {file: path.relative(process.cwd(), file), code, truncated};
}
function supportingFiles(entry,manifest) {
  const dir=path.resolve(path.dirname(entry.manifest));
  const seen=new Set(),queue=[manifest.files.entry, manifest.files.styles,...(manifest.files.files||[])].filter(Boolean);
  const output=[];
  let budget=18000;
  while(queue.length && budget>0 && seen.size<18) {
    const candidate=path.resolve(dir,queue.shift());
    if(!candidate.startsWith(dir+path.sep)) continue;
    const file=['','.js','.jsx','.ts','.tsx','/index.tsx','/index.jsx'].map(s=>candidate+s).find(f=>/\.(?:[jt]sx?|css|html?)$/i.test(f)&&fs.statSync(f,{throwIfNoEntry:false})?.isFile());
    if(!file||seen.has(file)||fs.realpathSync(file)!==file)continue;
    seen.add(file);
    const text=fs.readFileSync(file,'utf8');
    for(const m of text.matchAll(/(?:from\s*|import\s*\(?\s*|src=["']?)(?:["']?)(\.[^"'\s]+)["']/g))
      queue.push(path.resolve(path.dirname(file),m[1]));
    if(file!==path.resolve(dir,manifest.files.entry)){
      const code=text.slice(0,budget);
      output.push({file:path.relative(dir,file),code,truncated:code.length<text.length});
      budget-=code.length;
    }
  }
  return output;
}
export function reference(id, {includeSource = false} = {}) {
  const entry = entries().find(row => row.id === id);
  if (!entry) throw Error('参考组件 ID 不存在，请重新选择');
  const {manifest,demo,styles,styleReference} = inspect(entry);
  return { id, zhName:manifest.zhName, category:manifest.category, demo, manifest,
    ...(includeSource ? {entrySource:sourceExcerpt(entry,manifest),supportingFiles:supportingFiles(entry,manifest)} : {}),
    ...(includeSource ? {ruleTexts:cached('catalog/knowledge-index.json').filter(k=>[...(manifest.knowledgeRefs?.rules||[]),'interaction/css-hover-fill','principle/map-emil-you-dont-need-animations-3'].includes(k.id)).slice(0,4).map(k=>({id:k.id,review:k.reviewStatus,text:fs.readFileSync(k.rulePath,'utf8').slice(0,950)}))} : {}),
    styles, styleReference, knowledgeRefs:manifest.knowledgeRefs || {rules:[],motionTerms:[]} };
}
export function choicesFrom(ref, area, caption) {
  return Object.entries(ref.styleReference?.declarations || {}).map(([key,value]) =>
    [key.startsWith('font') || key === 'color' ? caption : area, key, value]);
}
