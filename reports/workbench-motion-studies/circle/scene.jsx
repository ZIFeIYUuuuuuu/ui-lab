import React from "react";
import {createRoot} from "react-dom/client";
import {flushSync} from "react-dom";
import PortraitLightbox from "/knowledge/principles/map-wxad-wxad-21/implementation/Component.jsx";

const get = selector => document.querySelector(selector);
flushSync(() => createRoot(get("#subject")).render(<PortraitLightbox />));
const card = get("#subject .portrait-card");
const photo = card.querySelector("img");
const caption = card.querySelector(".portrait-caption");
const viewport = get(".viewport");
const camera = get(".camera");
const page = get(".page");
const slider = get("#time");
const play = get("#play");
const duration = 7000;
// All dimensions are in the card's own coordinates. Only the parent camera zooms.
const variants = [
  {at:0, name:"对开", image:[163,0,171,232,38], title:[14,76,145,42], tag:[15,16,17], paper:35, ink:242},
  {at:385, name:"横幅", image:[0,0,334,133,30], title:[13,158,310,41], tag:[15,141,9], paper:207, ink:22},
  {at:795, name:"索引", image:[12,13,150,204,39], title:[172,75,150,41], tag:[174,23,20], paper:237, ink:27},
  {at:1205, name:"封面", image:[0,0,334,232,29], title:[15,156,316,47], tag:[17,14,10], paper:20, ink:255},
  {at:1640, name:"图录", image:[166,10,156,210,40], title:[14,80,149,42], tag:[16,17,19], paper:218, ink:20},
];
const buttons = variants.map((v,i) => {
  const b = document.createElement("button");
  b.type = "button";
  b.setAttribute("aria-label","查看"+v.name+"排版");
  b.title = v.name;
  b.onclick = () => seek(v.at + 180);
  get(".choices").append(b);
  return b;
});
const clamp = x => Math.min(1,Math.max(0,x));
function smooth(x){const s=clamp(x);return s*s*(3-2*s)}
const mix = (a,b,k) => a+(b-a)*k;
const sizes = values => values.map(v=>v+"px");
const gray = n => "rgb("+[n,n,n].join(" ")+")";
let t = 0, last = null, active = -1;
let running = !matchMedia("(prefers-reduced-motion: reduce)").matches;
let diameter = viewport.clientWidth;

function draw(){
  const i = variants.findLastIndex(v => v.at <= t);
  const b = variants[i], a = variants[Math.max(0,i-1)];
  const k = smooth((t-b.at)/125);
  const parts = key => b[key].map((v,j)=>mix(a[key][j],v,k));
  const [left,top,width,height,focus] = parts("image");
  const [tx,ty,tw,font] = sizes(parts("title"));
  const [tagX,tagY,footY] = sizes(parts("tag"));
  Object.assign(photo.style,{left:left+"px",top:top+"px",width:width+"px",height:height+"px",objectPosition:"50% "+focus+"%"});
  const coverShade = (i===3?k:i===4?1-k:0);
  photo.style.filter = "grayscale(1) brightness("+(1-.47*coverShade)+")";
  Object.assign(caption.style,{left:tx,top:ty,width:tw,fontSize:font});
  card.style.setProperty("--tag-x",tagX);
  card.style.setProperty("--tag-y",tagY);
  card.style.setProperty("--foot-y",footY);
  card.style.backgroundColor = gray(mix(a.paper,b.paper,k));
  card.style.color = gray(mix(a.ink,b.ink,k));
  if(active!==i){
    active=i;
    buttons.forEach((button,j)=>button.setAttribute("aria-pressed",String(i===j)));
    get("#layout-name").textContent=String(i+1).padStart(2,"0")+" / 05　"+b.name;
  }
  // Ease outward in logarithmic scale so the same landmarks remain traceable.
  const wide = smooth(t/4950);
  const closeScale = diameter*.78/334, farScale = diameter*.94/Math.hypot(780,490);
  const scale = closeScale * Math.pow(farScale/closeScale,wide);
  const focusX = mix(192,390,wide), focusY = mix(297,245,wide);
  camera.style.transform = "scale("+scale+") translate("+(-focusX)+"px,"+(-focusY)+"px)";
  camera.style.visibility="visible";
  page.style.setProperty("--reveal",smooth((t-850)/2350));
  slider.value = Math.round(t);
  slider.setAttribute("aria-valuetext",(t/1000).toFixed(2)+" 秒");
  get("#clock").value=(t/1000).toFixed(2)+" / 7.00 s";
  play.textContent=running?"暂停":t>=duration?"重播":"播放";
}
function seek(ms){running=false;t=ms;last=null;draw()}
function toggle(){if(t>=duration)t=0;running=!running;last=null;draw()}
slider.oninput=()=>seek(Number(slider.value));
play.onclick=toggle;
get("#restart").onclick=()=>{t=0;last=null;running=true;draw()};
card.addEventListener("click",()=>seek(t));
document.addEventListener("visibilitychange",()=>{last=null});
new ResizeObserver(()=>{diameter=viewport.clientWidth;draw()}).observe(viewport);
function frame(now){
  if(running&&!document.hidden){
    if(last!==null)t=Math.min(duration,t+now-last);
    if(t===duration)running=false;
    draw();
  }
  last=now;requestAnimationFrame(frame);
}
await photo.decode();
draw();
requestAnimationFrame(frame);
