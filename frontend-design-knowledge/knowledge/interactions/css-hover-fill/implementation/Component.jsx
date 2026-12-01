import React,{useState} from 'react';
import './styles.css';
export default function CssHoverFill({broken=false,duration=300}){
 const [active,setActive]=useState(false),[count,setCount]=useState(0);
 return <div className="css-fill-demo" style={{'--fill-duration':duration+'ms'}}><div className="fill-line"><span>操作前</span><button className={`css-fill ${broken?'broken-fill':''} ${active?'is-preview':''}`} onClick={()=>setCount(c=>c+1)}><span>查看项目</span></button><span>操作后</span></div><button aria-pressed={active} onClick={()=>setActive(x=>!x)}>{active?'关闭填充预览':'切换填充预览（触屏）'}</button><p role="status">已激活 {count} 次 · {duration}ms · cubic-bezier(0.7, 0, 0.2, 1)</p></div>
}
