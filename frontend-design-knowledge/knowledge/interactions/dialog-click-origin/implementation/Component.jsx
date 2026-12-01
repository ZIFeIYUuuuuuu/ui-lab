import React,{useState,useRef} from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import './styles.css';
export default function OriginDialog({fixedOrigin=false,duration=220}){
 const [open,setOpen]=useState(false),origin=useRef({x:innerWidth/2,y:innerHeight/2}),trigger=useRef(null),[last,setLast]=useState('未打开');
 function launch(e){const r=e.currentTarget.getBoundingClientRect();origin.current=e.detail?{x:e.clientX,y:e.clientY}:{x:r.left+r.width/2,y:r.top+r.height/2};trigger.current=e.currentTarget;setLast(`${e.detail?'指针':'键盘'}起点 ${Math.round(origin.current.x)}, ${Math.round(origin.current.y)}`);setOpen(true);}
 function animate(node){if(!node)return;const r=node.getBoundingClientRect(),x=fixedOrigin?r.width/2:origin.current.x-r.left,y=fixedOrigin?r.height/2:origin.current.y-r.top;node.style.transformOrigin=`${x}px ${y}px`;if(!matchMedia('(prefers-reduced-motion: reduce)').matches)node.animate([{opacity:0,transform:'translate(-50%,-50%) scale(.8)'},{opacity:1,transform:'translate(-50%,-50%) scale(1)'}],{duration,easing:'cubic-bezier(.2,.8,.2,1)'});}
 return <div><div className="origin-triggers">{['左侧入口','中间入口','右侧入口'].map(t=><button key={t} onClick={launch}>{t}</button>)}</div><p role="status">{last}</p><Dialog.Root open={open} onOpenChange={setOpen}><Dialog.Portal><Dialog.Overlay className="modal-overlay"/><Dialog.Content ref={animate} className="modal-panel" onCloseAutoFocus={e=>{e.preventDefault();trigger.current?.focus()}}><Dialog.Title>当前项目详情</Dialog.Title><Dialog.Description>{fixedOrigin?'所有入口都从固定中心缩放。':'起点来自实际点击坐标；键盘使用触发器中心。'}</Dialog.Description><label>项目标题<input defaultValue="设计知识系统"/></label><Dialog.Close asChild><button className="primary">关闭对话框</button></Dialog.Close></Dialog.Content></Dialog.Portal></Dialog.Root></div>
}
