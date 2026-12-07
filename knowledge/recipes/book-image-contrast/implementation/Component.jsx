import React,{useEffect,useRef,useState} from "react";
import {Stage,Layer,Image as CanvasImage,Label,Tag,Text} from "react-konva";
import "./styles.css";

export default function CoverComposer({avoid=false}){
  const stage=useRef(null);
  const [photo,setPhoto]=useState(null),[title,edit]=useState("计算史人物"),[pos,move]=useState({x:68,y:66}),[result,report]=useState("");
  useEffect(()=>{let active=true;const img=new window.Image();img.onload=()=>{if(active)setPhoto(img)};img.src="/grace-hopper.jpg";return()=>{active=false}},[]);
  function save(){
    const a=document.createElement("a");a.download="印刷封面.png";a.href=stage.current.toDataURL({pixelRatio:2});a.click();report("已导出 560 × 320 px");
  }
  return <section className="fn-lab"><label>封面题签<input value={title} onChange={e=>edit(e.target.value)}/></label>
    <div style={{maxWidth:"100%",overflow:"auto"}}><Stage width={280} height={160} ref={stage}>
      <Layer>{photo&&<CanvasImage image={photo} width={280} height={160}/>}
        <Label draggable x={pos.x} y={pos.y}
          dragBoundFunc={p=>({x:Math.min(140,Math.max(0,p.x)),y:Math.min(130,Math.max(0,p.y))})}
          onDragEnd={e=>move(e.target.position())}>
          <Tag fill={avoid?"rgba(32,48,33,0.12)":"rgba(32,48,33,0.92)"} />
          <Text text={title} width={140} height={30} padding={6} fontSize={16} fill="white" wrap="none" ellipsis/>
        </Label>
      </Layer>
    </Stage></div>
    <button onClick={()=>move({x:8,y:122})}>题签移至左下</button> <button disabled={!photo} onClick={save}>导出封面 PNG</button>
    <output>题签 {Math.round(pos.x)}, {Math.round(pos.y)} · {result}</output>
  </section>
}
