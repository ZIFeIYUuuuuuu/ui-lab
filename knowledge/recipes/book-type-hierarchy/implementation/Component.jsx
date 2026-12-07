import React,{useState} from "react";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import "./styles.css";

const modules={toolbar:[[{header:[1,2,false]}],["bold","italic","blockquote"],["clean"]]};
export default function SemanticManuscript({avoid=false}){
  const [html,save]=useState("<p>纸张的纹理决定了这份手稿的阅读节奏。</p>");
  return <section className="fn-lab"><h3>语义排印手稿</h3>
    <ReactQuill theme="snow" value={html} onChange={save} modules={modules} />
    <article className="type-proof" style={{borderLeft:"3px solid #799987",padding:"4px 12px"}}>
      <small>付印预览</small><div className={avoid?"flat-type":"normal-type"}><ReactQuill readOnly theme="bubble" value={html} modules={{toolbar:false}}/></div>
    </article></section>
}
