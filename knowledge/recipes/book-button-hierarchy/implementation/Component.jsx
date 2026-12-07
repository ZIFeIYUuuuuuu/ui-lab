import React,{useState} from "react";
import {FloatButton} from "antd";
import "./styles.css";

export default function ProofActions({avoid=false}){
 const [title,edit]=useState("季刊印样"),[result,report]=useState("待核对"),[count,save]=useState(0);
 return <section className="fn-lab"><label>稿件标题<input value={title} onChange={e=>edit(e.target.value)}/></label>
 <div style={{position:"relative",height:174,padding:"18px 68px 8px 12px",background:"#f3f1e7"}}>
   <small>待交付印样</small><h3>{title}</h3><p>已保存 {count} 次</p>
   <FloatButton.Group trigger="click" placement="left" aria-label="稿件操作" icon={<span>⋯</span>}
    style={{position:"absolute",insetInlineEnd:12,insetBlockEnd:18}}>
    <FloatButton type="primary" aria-label="保存更改" icon={<span>存</span>} onClick={()=>{if(title.trim()){save(c=>c+1);report("已保存 · "+title)}}}/>
    <FloatButton type={avoid?"primary":"default"} aria-label="预检稿件" icon={<span>检</span>} onClick={()=>report("预检 · "+title)}/>
   </FloatButton.Group>
 </div><output>{result}</output></section>
}
