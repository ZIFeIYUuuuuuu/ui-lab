import React, { useId, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { FloatingSheet } from './index.jsx';

function Project() {
  const [project, setProject] = useState({ name: '沿岸观察手册', editor: '编辑组', description: '收集滨海步道的现场记录与地形观察。', notes: '' });
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(project);
  const form = useId();
  function toggle(next) {
    if (next) setDraft({ ...project });
    setOpen(next);
  }
  return <>
    <p className="demo-meta">项目档案 / FIELD NOTES</p><h1>{project.name}</h1>
    <section className="demo-card"><p>{project.description}</p><p className="demo-muted">负责人 · {project.editor}</p>
      <FloatingSheet title="项目设置" description="编辑项目资料，保存后更新档案。" open={open} onOpenChange={toggle}
        trigger={<button className="demo-btn">打开项目设置</button>}
        footer={<button form={form} className="demo-btn demo-primary">保存项目</button>}>
        <form id={form} onSubmit={event => { event.preventDefault(); setProject(draft); toggle(false); }}>
          {Object.entries({ name: '项目名称', editor: '负责人', description: '项目简介', notes: '工作笔记' }).map(([key, label]) => {
            const Input = ['notes', 'description'].includes(key) ? 'textarea' : 'input';
            return <label className="demo-field" key={key}>{label}<Input required={key === 'name'} rows={key === 'notes' ? 10 : 4}
              value={draft[key]} onChange={event => setDraft({ ...draft, [key]: event.target.value })} /></label>;
          })}
        </form>
      </FloatingSheet>
    </section>
  </>;
}
createRoot(document.getElementById('root')).render(<Project />);
