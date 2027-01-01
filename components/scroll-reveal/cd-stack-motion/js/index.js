import {gsap} from "gsap";
import {ScrollTrigger} from "gsap/ScrollTrigger";
import {StackMotionEffect as Cascade} from "./effect-1/stackMotionEffect";
import {StackMotionEffect as Spiral} from "./effect-2/stackMotionEffect";
import {StackMotionEffect as Flight} from "./effect-3/stackMotionEffect";
import {preloadImages} from "./utils";

gsap.registerPlugin(ScrollTrigger);
const root=document.querySelector("main");
const track=document.querySelector(".track");
const buttons=Array.from(document.querySelectorAll("nav button"));
const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
const effects=[Cascade,Spiral,Flight];
const sections=effects.map((Effect,formation)=>{
  const section=document.createElement("section");
  const stage=document.createElement("div");
  const deck=document.createElement("div");
  section.className="wrap__inner";
  stage.className="perspective";
  deck.className="content";
  for(let index=0;index<(reduced?5:27);index++){
    const card=document.createElement("div");
    card.className="card";
    const photo=document.createElement("div");
    photo.className="card__img";
    photo.style.backgroundImage="url(./img/"+((index+formation*3)%10+1)+".jpg)";
    card.append(photo);
    deck.append(card);
  }
  stage.append(deck);
  section.append(stage);
  track.append(section);
  return section;
});
function jump(index,behavior="auto") {
  const offsets = reduced ? [0,1,2] : [.045,.65,1.15];
  root.scrollTo({top:root.clientHeight*offsets[index],behavior});
}
buttons.forEach((button,index)=>button.addEventListener("click",()=>jump(index,reduced?"instant":"smooth")));
function update(){
  const progress = root.scrollTop / root.clientHeight;
  const index = reduced ? Math.round(progress) : progress < .36 ? 0 : progress < .91 ? 1 : 2;
  buttons.forEach((button,position)=>button.setAttribute("aria-pressed",String(index===position)));
}
root.addEventListener("scroll",update,{passive:true});
await preloadImages(".card__img");
if(!reduced){
  ScrollTrigger.defaults({scroller:root});
  sections.forEach((section,index)=>new effects[index](section));
  ScrollTrigger.refresh();
  jump(0);
  ScrollTrigger.update();
}
document.body.classList.remove("loading");
update();
