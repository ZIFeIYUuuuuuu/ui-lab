import React, { useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { StackedUndoToast, useStackedUndoToast } from './index.jsx';

const notes = ['滨海步道', '潮间带植被观察', '灯塔', '河口风向', '盐沼'];
function Inbox() {
  const [archived, setArchived] = useState({});
  const serial = useRef(0);
  const { queueId, notify } = useStackedUndoToast();
  function archive(name) {
    const operationId = ++serial.current;
    setArchived(previous => ({ ...previous, [name]: operationId }));
    notify({ operationId, title: name + '已归档', description: '现场笔记已移出待整理列表。',
      undo: id => setArchived(previous => {
        if (previous[name] !== id) return previous;
        const next = { ...previous };
        delete next[name];
        return next;
      }),
    });
  }
  return <><p className="demo-meta">观察手记 / INBOX</p><h1>整理现场笔记</h1>
    <section className="demo-card">
      <strong aria-live="polite">待整理 {notes.length - Object.keys(archived).length} · 已归档 {Object.keys(archived).length}</strong>
      {notes.map(name => <div key={name} className="demo-row"><span>{name}</span>
        {archived[name] ? <small className="demo-muted">已归档</small> :
          <button className="demo-btn" aria-label={'归档' + name} onClick={() => archive(name)}>归档</button>}</div>)}
    </section><StackedUndoToast queueId={queueId} /></>;
}
createRoot(document.getElementById('root')).render(<Inbox />);
