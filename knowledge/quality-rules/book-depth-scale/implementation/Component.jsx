import React,{useLayoutEffect,useRef,useState} from "react";
import {Cascader} from "antd";
import "./styles.css";

const options=[{value:"承托面",label:"承托面",children:[{value:"卡片",label:"卡片",children:[{value:"悬浮命令",label:"悬浮命令"}]}]}];
export default function DepthProbe({avoid=false}){
  const [path,select]=useState(["承托面"]),[shadow,read]=useState("");
  const surface=useRef(null);
  useLayoutEffect(()=>{read(getComputedStyle(surface.current).boxShadow);},[path,avoid]);
  const level=path.length-1;
  return <section className="fn-lab"><h3>样张表面层级</h3>
    <Cascader options={options} value={path} changeOnSelect allowClear={false} aria-label="选取承托关系" onChange={items=>select(items)} />
    <article ref={surface} style={{margin:"18px 8px",padding:16,background:"white",boxShadow:avoid?"0 1px 3px #40564866":
      ["none","0 2px 5px #40564855","0 8px 18px #40564866"][level]}}>{path.join(" / ")}</article>
    <output>第 {path.length} 层 · 实测投影 {shadow}</output></section>
}
