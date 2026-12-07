import React, { useRef, useState, useId } from "react";
import AceEditor from "react-ace";
import "ace-builds/src-noconflict/mode-css";
import "./styles.css";

export default function TypeStyleHistory({avoid = false}) {
  const id = useId();
  const editor = useRef(null);
  const [source, setSource] = useState(".imprint { letter-spacing: 0.04em; }");
  const spacing = source.match(/letter-spacing:\s*(-?\d*\.?\d+(?:em|px))\s*;/)?.[1] || "normal";
  return <section className="fn-lab"><h3>字距修订单</h3>
    <AceEditor name={"style-"+id} mode="css" width="100%" height="105px" value={source}
      setOptions={{useWorker:false,showPrintMargin:false,showLineNumbers:true}}
      onChange={setSource} onLoad={instance => {editor.current=instance;}} />
    <div className="fn-row">
      <button onClick={()=>{const instance=editor.current;instance.session.getUndoManager().startNewGroup();instance.selectAll();instance.insert(".imprint { letter-spacing: 0.12em; }");}}>试排宽字距</button>
      <button onClick={()=>editor.current.undo()}>撤销</button>
      <button onClick={()=>editor.current.redo()}>重做</button>
    </div>
    <p style={{letterSpacing:avoid ? "normal" : spacing,fontSize:22}}>FIELD NOTES · 印次记录</p>
    <output>当前声明 {spacing}</output></section>
}
