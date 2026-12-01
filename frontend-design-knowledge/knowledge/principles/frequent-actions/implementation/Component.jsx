import React,{useState} from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import './styles.css';
export default function QuickSearch({repeatedEntrance=false}){
 const [count,setCount]=useState(0),[q,setQ]=useState('');
 return <Dialog.Root onOpenChange={o=>{if(o)setCount(c=>c+1)}}><Dialog.Trigger asChild><button className="primary">打开快捷搜索</button></Dialog.Trigger><p role="status">打开次数 {count} · {repeatedEntrance?'每次 900ms':count>1?'连续打开 0ms':'首次 120ms，之后 0ms'}</p><Dialog.Portal><Dialog.Overlay className="modal-overlay"/><Dialog.Content className={'modal-panel search-panel '+(repeatedEntrance?'slow-search':count>1?'instant-search':'first-search')}><Dialog.Title>搜索工作区</Dialog.Title><Dialog.Description>键入关键词筛选当前本地页面。</Dialog.Description><label>关键词<input autoFocus value={q} onChange={e=>setQ(e.target.value)}/></label><ul>{['设计回顾','项目简报','组件规范'].filter(x=>x.includes(q)).map(x=><li key={x}>{x}</li>)}</ul>{!['设计回顾','项目简报','组件规范'].some(x=>x.includes(q))&&<p>没有匹配结果</p>}<Dialog.Close asChild><button>关闭搜索</button></Dialog.Close></Dialog.Content></Dialog.Portal></Dialog.Root>
}
