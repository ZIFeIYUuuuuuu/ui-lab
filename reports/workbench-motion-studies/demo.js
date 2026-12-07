const el = id => document.getElementById(id);
async function asset(name, format = 'text') {
  const response = await fetch(new URL('assets/' + name, import.meta.url));
  if (!response.ok) throw Error(name + ' 加载失败');
  return response[format]();
}
function parseRle(source) {
  const lines = source.split(/\r?\n/).filter(line => line && !line.startsWith('#'));
  if (!/^x\s*=.*rule\s*=\s*B3\/S23/i.test(lines.shift())) throw Error('未知的生命游戏规则');
  let x = 0, y = 0, count = '', cells = [];
  for (const symbol of lines.join('').trim()) {
    if (/\d/.test(symbol)) { count += symbol; continue; }
    const n = Number(count || 1);
    count = '';
    if (symbol === '!') break;
    if (symbol === '$') { x = 0; y += n; }
    else if (symbol === 'b') x += n;
    else if (symbol === 'o') { for (let j = 0; j < n; j++) cells.push([x++, y]); }
  }
  return cells;
}
const [gun, glider] = await Promise.all([asset('gosperglidergun.rle').then(parseRle), asset('glider.rle').then(parseRle)]).catch(e => { el('heading').textContent='演示素材未载入'; el('description').textContent=e.message; throw e; });

const canvas = el('life'), ctx = canvas.getContext('2d');
const cols = 116, rows = 74, size = cols * rows;
let field = new Uint8Array(size), next = new Uint8Array(size), glow = new Uint8Array(size);
let generation = 0, population = 0, tick = 0, lifeTime = 0, layerTime = 0;
if (location.hash === '#layers' && location.protocol !== 'file:') location.replace('./circle/');
const initialTab = location.hash === '#layers' ? 'layers' : 'life';
let scene = initialTab, playing = !matchMedia('(prefers-reduced-motion: reduce)').matches, last = 0;
let w=1,h=1;
function populate(pattern, left, top) { for(const [x,y] of pattern) field[(top+y)*cols+left+x] = 1; }
function resetLife() {
  field.fill(0); next.fill(0); glow.fill(0);
  populate(gun,15,15); populate(glider,67,26);
  generation=0; population=gun.length+glider.length; tick=0; lifeTime=0;
}
function stepLife() {
  let alive=0;
  for(let y=1;y<rows-1;y++) for(let x=1;x<cols-1;x++) {
    const k=y*cols+x;
    const n=field[k-cols-1]+field[k-cols]+field[k-cols+1]+field[k-1]+field[k+1]+field[k+cols-1]+field[k+cols]+field[k+cols+1];
    const value=Number(n===3 || (n===2 && field[k]===1));
    next[k]=value;alive+=value;
    glow[k]=!value&&field[k]?3:Math.max(0,glow[k]-1);
  }
  [field,next]=[next,field];population=alive;generation++;
}
const clamp=v=>Math.max(0,Math.min(1,v));
function ease(v){v=clamp(v);return v*v*(3-2*v)}
const blend=(a,b,t)=>a+(b-a)*t;
function renderLife() {
  ctx.fillStyle='#0b0d0e';ctx.fillRect(0,0,w,h);
  const pull=ease((lifeTime-1.9)/3.85);
  const startScale=Math.min(w/20,h/9), wideScale=Math.min((w-76)/79,(h-45)/38);
  const pitch=blend(startScale,wideScale,pull);
  const cx=blend(68.5+Math.min(generation,27)/4,49,pull),cy=blend(27.5+Math.min(generation,27)/4,27,pull);
  const ox=w/2-cx*pitch,oy=h/2-cy*pitch;
  let x0=Math.max(0,Math.floor(-ox/pitch)),y0=Math.max(0,Math.floor(-oy/pitch));
  let x1=Math.min(cols,Math.ceil((w-ox)/pitch)),y1=Math.min(rows,Math.ceil((h-oy)/pitch));
  const inset=pitch*.10;
  for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
    const k=y*cols+x,px=ox+x*pitch,py=oy+y*pitch;
    if(field[k]||glow[k]){
      ctx.fillStyle=field[k]?'#e6e9e5':['','#1e2223','#2d3334','#454c4c'][glow[k]];
      ctx.fillRect(px+inset,py+inset,pitch-2*inset,pitch-2*inset);
    }else{
      ctx.fillStyle=(x%4===0&&y%4===0)?'#3a4041':'#202426';
      ctx.fillRect(px+pitch*.49,py+pitch*.49,Math.max(1,pitch*.035),Math.max(1,pitch*.035));
    }
  }
  // The measurement brackets follow the actual coordinates of the initial gun.
  if(pull>.83){
    ctx.globalAlpha=(pull-.83)/.17;ctx.strokeStyle='#69716f';ctx.lineWidth=1;
    const x=ox+13.9*pitch,y=oy+13.8*pitch,gw=38.2*pitch,gh=12*pitch,arm=Math.min(12,pitch);
    for(const [dx,dy,sx,sy] of [[0,0,1,1],[gw,0,-1,1],[0,gh,1,-1],[gw,gh,-1,-1]]){
      ctx.beginPath();ctx.moveTo(x+dx+sx*arm,y+dy);ctx.lineTo(x+dx,y+dy);ctx.lineTo(x+dx,y+dy+sy*arm);ctx.stroke();
    }
    ctx.font='10px Menlo,monospace';ctx.fillStyle='#9da4a1';ctx.fillText('GOSPER / P30',x,y-8);ctx.globalAlpha=1;
  }
  el('metric').textContent=String(generation).padStart(4,'0');
  el('stage-detail').textContent=pull<.45?'DETAIL / GLIDER':'FIELD / GOSPER GUN';
  el('instrument-value').textContent='全场存活  '+population+'　 /　 周期 30 代';
}
// Coordinates belong to the same DOM children in each card layout.
const layouts = [
  { label:'封面', paper:28, ink:242, panel:43, art:[263,0,271,244], crop:[50,33], type:[20,23], name:[18,70,49], author:[22,132], period:[19,174], unit:[142,210] },
  { label:'横幅', paper:38, ink:246, panel:43, art:[0,0,533,122], crop:[50,26], type:[17,139], name:[15,164,48], author:[19,218], period:[429,145], unit:[429,212] },
  { label:'名片', paper:216, ink:28, panel:50, art:[15,16,161,210], crop:[49,39], type:[200,27], name:[197,67,49], author:[202,126], period:[199,169], unit:[420,209] },
  { label:'海报', paper:20, ink:245, panel:43, art:[0,0,340,244], crop:[49,32], type:[353,20], name:[350,63,41], author:[354,117], period:[352,166], unit:[435,211] },
  { label:'底片', paper:53, ink:247, panel:26, art:[128,17,277,211], crop:[49,36], type:[10,15], name:[10,44,27], author:[10,87], period:[421,150], unit:[422,211] },
  { label:'分栏', paper:30, ink:246, panel:39, art:[0,0,229,244], crop:[50,40], type:[252,22], name:[248,66,52], author:[253,132], period:[251,175], unit:[427,210] }
];
const duration=6.96;
const positions=[0,0.84,1.55,2.03,2.62,3.21,3.80,4.39,5.43,6.7];
const transitions=[1.77,2.36,2.95,3.54,4.13];
const gray=n=>'rgb('+Math.round(n)+' '+Math.round(n)+' '+Math.round(n)+')';
const parts=['type','name','author','period','unit'];
function shape(from,to,mix){
 const tone=k=>gray(blend(from[k],to[k],mix));
 el('object').style.backgroundColor=tone('paper');el('object').style.color=tone('ink');
 el('art').style.backgroundColor=tone('panel');el('portrait-photo').style.objectPosition=from.crop.map((v,i)=>blend(v,to.crop[i],mix)+'%').join(' ');
 const rect=from.art.map((v,i)=>blend(v,to.art[i],mix)+'px');
 Object.assign(el('art').style,{left:rect[0],top:rect[1],width:rect[2],height:rect[3]});
 for(const part of parts){
   const a=from[part],b=to[part],node=el(part);
   node.style.transform='translate('+blend(a[0],b[0],mix)+'px,'+blend(a[1],b[1],mix)+'px)';
   if(part==='name')node.style.fontSize=blend(a[2],b[2],mix)+'px';
 }
}
let previousShape='';
function renderLayers(){
 const t=layerTime;
 let at=0,mix=0;
 for(let i=0;i<transitions.length;i++){
   const progress=ease((t-transitions[i])/.21);
   if(progress>=1){at=i+1;mix=0;}else if(progress>0){at=i;mix=progress;break;}
 }
 const shapeKey=at+':'+mix.toFixed(4);
 if(shapeKey!==previousShape){shape(layouts[at],layouts[Math.min(layouts.length-1,at+1)],mix);previousShape=shapeKey;}
 const camera=ease((t-.56)/.97)*(1-ease((t-5.12)/1.04));
 const lift=ease((t-.78)/.75)*(1-ease((t-4.85)/.93));
 const highlight=ease((t-.35)/.27)*(1-ease((t-5.65)/.53));
 const fit=Math.min((w-46)/1000,(h-49)/520);
 el('mount').style.transform='translate(-50%,-50%) scale('+fit+')';
 el('plane').style.transform='translate('+camera*171+'px,'+(-camera*32)+'px) rotateX('+camera*16+'deg) rotateY('+(-camera*13)+'deg) scale('+(1+camera*.28)+')';
 const obj=el('object');obj.style.transform='translateZ('+(lift*94)+'px) translateY('+(-lift*10)+'px) rotateX('+(-lift*7)+'deg) rotateY('+(lift*8)+'deg)';
 obj.style.boxShadow='0 '+(lift*24)+'px '+(lift*32)+'px rgba(0,0,0,'+lift*.46+')';
 obj.style.outline='2px solid rgba(239,239,235,'+highlight+')';
 el('socket').style.opacity=lift;document.querySelector('.atlas-sheet').style.filter='brightness('+(1-.40*lift)+')';
 const shown=Math.min(layouts.length-1,at+(mix>.5?1:0)),letter='ABCDEF'[shown];
 const phase=t<.35?'整页':t<.78?'选中项目':t<1.53?'拉近与抬升':t<4.85?'组件悬浮 · '+layouts[shown].label:t<5.78?'落回原位':t<6.16?'拉回整页':'归位完成';
 el('stage-detail').textContent=phase;
 el('metric').textContent=letter;
 el('instrument-value').textContent='肖像图册　/　'+letter+' · '+layouts[shown].label;
 el('scrub').value=Math.round(t*100);el('scrub').setAttribute('aria-valuetext',t.toFixed(1)+' 秒，'+phase);
}
el('scrub').oninput=e=>{playing=false;layerTime=Number(e.target.value)/100;view()};
function view(){
 const life=scene==='life';canvas.hidden=!life;el('layers').hidden=life;el('timeline').hidden=life;
 el('life-tab').setAttribute('aria-pressed',life);el('layers-tab').setAttribute('aria-pressed',!life);
 el('super').textContent=life?'01　/　CELLULAR AUTOMATA':'02　/　LAYER INSPECTION';
 el('heading').textContent=life?'五个格子，斜向前进。':'一张项目卡，六种排版。';
 el('description').textContent=life?'留意最先出现的五格。视野拉远后，另一组细胞每隔三十代就会发射一个滑翔机。':'从 UI Lab 项目库推近肖像图册，连续切换五次排版，再带着选定版本归位。';
 el('metric-label').textContent=life?'GENERATION':'VERSION';
 el('metric-sub').textContent=life?'当前代数':'当前网页版本';
 el('stage-label').textContent=life?'LIFE　/　B3·S23':'UI LAB　/　项目库';
 el('credit').textContent=life?'Glider · Richard K. Guy　 /　 Gosper glider gun · Bill Gosper':'UI Lab　/　Grace Hopper · 本地项目素材';
 el('next').textContent=life?'下一代':'下一阶段';el('switch').textContent=life?'看网页图层 →':'← 看生命游戏';
 el('play').textContent=playing?'暂停':(!life && layerTime>=duration?'重播':'播放');
 if(life)renderLife();else renderLayers();
}
function change(s){if(s==='layers' && location.protocol!=='file:'){location.assign('./circle/');return}scene=s;history.replaceState(null,'',s==='life'?'#life':'#layers');view()}
el('life-tab').onclick=()=>change('life');el('layers-tab').onclick=()=>change('layers');
el('switch').onclick=()=>change(scene==='life'?'layers':'life');
el('play').onclick=()=>{if(scene==='layers'&&layerTime>=duration)layerTime=0;playing=!playing;view()};
el('next').onclick=()=>{playing=false;if(scene==='life'){tick=0;stepLife();lifeTime+=.14}else{layerTime=positions.find(v=>v>layerTime+.03)??0}view()};
el('reset').onclick=()=>{if(scene==='life')resetLife();else layerTime=0;view()};
el('open-sources').onclick=e=>{e.preventDefault();el('sources').showModal()};
document.addEventListener('keydown',e=>{if(e.code==='Space'&&e.target===document.body&&!el('sources').open){e.preventDefault();el('play').click()}});
function resize(){const r=el('screen').getBoundingClientRect();w=r.width;h=r.height;const d=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0);view()}
function animate(now){
 const dt=last?Math.min((now-last)/1000,.12):0;last=now;
 if(playing&&!document.hidden&&!el('sources').open){if(scene==='life'){lifeTime+=dt;tick+=dt;while(tick>=.14){stepLife();tick-=.14}renderLife()}else{layerTime=Math.min(duration,layerTime+dt);renderLayers();if(layerTime===duration){playing=false;view()}}}
 requestAnimationFrame(animate);
}
resetLife();resize();new ResizeObserver(resize).observe(el('screen'));requestAnimationFrame(animate);
