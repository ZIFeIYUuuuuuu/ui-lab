import React,{useState} from "react";
import {motion,useAnimate} from "motion/react";
import {ChevronLeft,ChevronRight,Waves,Cloud,Diamond} from "lucide-react";

const cards=[["水面","湖蓝","#e8f0fe",Waves],["晴空","天蓝","#f8fafd",Cloud],["玻璃","冰蓝","#f0f4f9",Diamond]];
export default function Deck(){
  const [top,setTop]=useState(0),[scope,animate]=useAnimate(), busy=React.useRef(false);
  async function turn(direction){
    if(busy.current)return;
    busy.current=true;
    const card=scope.current.querySelector('[data-front="true"]');
    await animate(card,{x:direction*280,opacity:0},{duration:.22});
    await animate(card,{x:0,opacity:1},{duration:0});
    setTop(current=>(current+(direction<0?1:2))%3);
    busy.current=false;
  }
  return <div ref={scope} className="w-72 overflow-hidden px-5 py-2">
    <div className="relative h-40">{cards.map(([name,color,bg,Icon],i)=>{
      const depth=(i-top+3)%3, active=depth===0;
      return <motion.article key={name} data-front={active} drag={active?"x":false} dragConstraints={{left:0,right:0}} dragElastic={0.8} dragMomentum={false}
        onDragEnd={(_,info)=>{if(Math.abs(info.offset.x)>50)turn(Math.sign(info.offset.x));}}
        animate={{y:depth*9,scale:1-depth*.055,rotate:depth*1.4}}
        transition={{type:"spring",stiffness:390,damping:31}}
        style={{background:bg,zIndex:3-depth,touchAction:"pan-y"}} className="absolute inset-x-0 top-1 h-32 select-none rounded-2xl border border-[#dee2e8] p-5 text-[#041e49] shadow-[0_1px_2px_rgba(15,23,42,0.06)]">
        <div className="flex justify-between"><Icon/><small>{color}</small></div><h2 className="mt-4 text-xl font-semibold">{name}</h2>
      </motion.article>;
    })}</div><div className="flex items-center justify-center gap-5 text-[#041e49]"><button aria-label="上一张" onClick={()=>turn(1)}><ChevronLeft/></button><output className="text-xs tabular-nums">{top+1} / 3</output><button aria-label="下一张" onClick={()=>turn(-1)}><ChevronRight/></button></div>
  </div>;
}
