import React,{useState} from 'react';
import {Drawer} from 'vaul';
import './styles.css';
export default function FloatingDrawer({flat=false}){
 const [saved,setSaved]=useState(false);
 return <div className="drawer-context"><h3>项目 / 设计系统</h3><p>成员与文档仍在原页面。抽屉承载当前项目的设置子流程。</p><Drawer.Root direction="right"><Drawer.Trigger asChild><button className="primary">打开项目设置</button></Drawer.Trigger><Drawer.Portal><Drawer.Overlay className={'drawer-overlay '+(flat?'flat-overlay':'')}/><Drawer.Content className={'floating-drawer '+(flat?'flat-drawer':'')}><Drawer.Title>项目设置</Drawer.Title><Drawer.Description>保存后返回原页面。当前示例不连接业务后端。</Drawer.Description><div className="drawer-body"><label>项目名称<input defaultValue="设计知识系统"/></label><label>说明<textarea defaultValue="可追溯、可运行、可迁移的设计实践。"/></label>{Array.from({length:18},(_,i)=><p key={i}>设置项 {i+1} · 保留足够的内容空间与滚动路径。</p>)}</div><footer><button className="primary" onClick={()=>setSaved(true)}>保存项目</button><Drawer.Close asChild><button>关闭抽屉</button></Drawer.Close><p role="status">{saved?'项目已保存（本地）':'尚未修改'}</p></footer></Drawer.Content></Drawer.Portal></Drawer.Root></div>
}
