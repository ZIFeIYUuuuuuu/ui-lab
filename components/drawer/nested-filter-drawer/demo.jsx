import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { NestedFilterDrawer } from './index.jsx';

const subjects = ['滨海步道', '潮间带', '盐沼', '风向', '灯塔', '湿地', '岩层', '河口', '防波堤', '码头', '滩涂', '沙丘'];
const options = labels => labels.map(label => ({ value: label, label }));
const fields = [
  { key: 'date', label: '日期范围', options: options(['近 7 天', '近 30 天']) },
  { key: 'kind', label: '资料类型', options: options(['现场笔记', '摄影记录']) },
  { key: 'subject', label: '观察主题', options: options(subjects) },
];
const records = subjects.map((subject, index) => ({
  subject, kind: index % 2 ? '摄影记录' : '现场笔记', daysAgo: index * 4,
}));
function Archive() {
  const [filters, setFilters] = useState({});
  const visible = records.filter(record =>
    (!filters.subject || filters.subject === record.subject) &&
    (!filters.kind || filters.kind === record.kind) &&
    (!filters.date || record.daysAgo < (filters.date === '近 7 天' ? 7 : 30)));
  return <><p className="demo-meta">研究资料 / ARCHIVE</p><h1>沿岸观察档案</h1>
    <section className="demo-card">
      <div className="demo-row"><strong aria-live="polite">{visible.length} 份资料</strong>
        <NestedFilterDrawer fields={fields} value={filters} onApply={setFilters}
          trigger={<button className="demo-btn">筛选资料</button>} /></div>
      <p className="demo-muted">{Object.values(filters).join(' · ') || '全部资料'}</p>
      {visible.map(record => <div key={record.subject} className="demo-row">
        <strong>{record.subject}</strong><small>{record.kind} · {record.daysAgo ? record.daysAgo + ' 天前' : '今天'}</small>
      </div>)}
      {!visible.length && <p>当前筛选条件下没有资料。</p>}
    </section></>;
}
createRoot(document.getElementById('root')).render(<Archive />);
