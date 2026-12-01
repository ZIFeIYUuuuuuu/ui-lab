import React, {useState} from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import './styles.css';
export default function ActionHierarchy({equalWeight=false}) {
 const [message,setMessage]=useState('草稿尚未发布');
 return <section className={'action-demo '+(equalWeight?'equal-weight':'')}>
  <div className="document-heading"><span>项目简报</span><small>今天 · 本地文档</small></div>
  <div className="toolbar" aria-label="文档工具栏"><button onClick={()=>setMessage('已保存到本地演示状态')}>保存草稿</button><button onClick={()=>setMessage('预览已就绪，可继续编辑')}>预览</button><Dialog.Root><Dialog.Trigger asChild><button className="primary">发布文档</button></Dialog.Trigger><Dialog.Portal><Dialog.Overlay className="modal-overlay"/><Dialog.Content className={'modal-panel action-demo '+(equalWeight?'equal-weight':'')}><Dialog.Title>发布项目简报？</Dialog.Title><Dialog.Description>这只改变当前演示状态，不向外部发送内容。</Dialog.Description><div className="toolbar end"><Dialog.Close asChild><button>继续编辑</button></Dialog.Close><Dialog.Close asChild><button className="primary" onClick={()=>setMessage('文档已发布 · 本地演示')}>确认发布</button></Dialog.Close></div></Dialog.Content></Dialog.Portal></Dialog.Root></div>
  <div className="paper"><h3>让下一步更明确</h3><p>同一份文档，需要保存、预览与发布。视觉重量应帮助用户辨认当前任务。</p></div><p role="status">{message}</p>
 </section>;
}
