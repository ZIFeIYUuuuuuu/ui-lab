import React,{useEffect,useId,useState} from "react";
import Uppy from "@uppy/core";
import Dashboard from "@uppy/react/dashboard";
import "@uppy/core/css/style.css";
import "@uppy/dashboard/css/style.css";
import "./styles.css";

export default function ImportWorkspace({avoid=false}){
  const id=useId(),[readonly,lock]=useState(false),[client,connect]=useState(null);
  const [records,save]=useState([]),[notice,report]=useState(""),[query,filter]=useState("");
  useEffect(()=>{
    if(readonly){connect(null);return;}
    let active=true;
    const uppy=new Uppy({id:"proof-"+id,autoProceed:false,restrictions:{allowedFileTypes:[".json"]}});
    uppy.on("file-added",async file=>{
      try{
        const data=JSON.parse(await file.data.text());
        if(!Array.isArray(data)|| !data.length)throw Error();
        const names=data.map(entry=>typeof entry==="string"?entry.trim():entry?.name?.trim());
        if(names.some(name=>!name))throw Error();
        if(active && uppy.getFile(file.id)){save(old=>[...old,...names]);report("已导入 "+names.length+" 条");}
      }catch{if(active)report("导入失败，请选择含名称的 JSON 列表。");}
    });
    uppy.on("restriction-failed",()=>report("导入失败，请选择 JSON 文件。"));
    connect(uppy);
    return ()=>{active=false;uppy.destroy();};
  },[id,readonly]);
  const matched=records.filter(n=>n.includes(query));
  return <section className="fn-lab"><fieldset><legend>校样库权限</legend>
    {["编辑","只读"].map((name,i)=><label key={name}><input type="radio" checked={readonly===Boolean(i)} onChange={()=>{lock(Boolean(i));report("")}}/>{name}</label>)}
    </fieldset>
    {readonly?<p>{avoid?"暂无内容":"只有查看权限，请切换编辑权限后导入。"}</p>:
      <><p>{avoid?"暂无内容":records.length?"继续导入校样":"还没有校样，请拖入目录 JSON。"}</p>
      {client&&<Dashboard uppy={client} width="100%" height={215} hideUploadButton proudlyDisplayPoweredByUppy={false}/>}</>}
    <output aria-live="polite">{notice}</output>
    {records.length>0&&<><label>筛选校样<input type="search" value={query} onChange={e=>filter(e.target.value)}/></label>
    {matched.length?<ul>{matched.slice(0,8).map((n,i)=><li key={i}>{n}</li>)}</ul>:<button onClick={()=>filter("")}>{avoid?"返回":"清除筛选"}</button>}</>}
  </section>
}
