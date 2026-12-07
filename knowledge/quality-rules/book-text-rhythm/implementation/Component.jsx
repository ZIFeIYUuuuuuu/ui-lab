import React,{useLayoutEffect,useRef,useState} from "react";
import {ResizableBox} from "react-resizable";
import "react-resizable/css/styles.css";
import "./styles.css";

export default function MeasureColumn({avoid=false}) {
  const [text,edit]=useState("在排印样稿中加入较长的名称，检查文字的宽度与节奏。".repeat(4));
  const [width,resize]=useState(235);
  const [lines,report]=useState(0);
  const copy=useRef(null);
  useLayoutEffect(()=>{
    const range=document.createRange();range.selectNodeContents(copy.current);
    const measure=()=>report(new Set([...range.getClientRects()].map(r=>r.top)).size);
    measure();const observer=new ResizeObserver(measure);observer.observe(copy.current);
    return ()=>observer.disconnect();
  },[text,width]);
  return <section className="fn-lab"><label>检查稿<textarea value={text} onChange={e=>edit(e.target.value)}/></label>
    <div style={{overflowX:"auto",paddingBottom:8}}>
      <ResizableBox width={width} height={148} axis="x" resizeHandles={["e"]} minConstraints={[145,148]} maxConstraints={[400,148]}
        onResize={(_,data)=>resize(data.size.width)}>
        <div style={{padding:12,height:"100%",overflow:"auto",border:"1px solid #9aac9e",background:"#f4f4eb"}}>
          <span ref={copy} style={{lineHeight:avoid?1:1.65}}>{text}</span>
        </div>
      </ResizableBox>
    </div>
    <button onClick={()=>resize(width===235?185:235)}>切换校样栏宽</button> <output>{width}px · 实测 {lines} 行</output>
  </section>
}
