import React from 'react';import {createRoot} from 'react-dom/client';
import {units} from './registry';import ExampleStage from './ExampleStage';import './styles.css';
if(new URLSearchParams(location.search).has('preview'))document.body.classList.add('preview');
const unit=units.find(u=>u.id===document.body.dataset.unit),variant=document.body.dataset.variant;
createRoot(document.getElementById('root')).render(<main className="standalone"><header><a href={'/#/knowledge/'+unit.id}>Fieldnotes / 返回知识文章</a><p className="eyebrow">INTERACTIVE REFERENCE</p><h1>{unit.name}</h1><p>{unit.id} · {variant} · 原始审核 {unit.reviewStatus}</p></header><ExampleStage unit={unit} variant={variant} exampleId={document.body.dataset.example}/><p className="standalone-note">当前页面使用知识单元的真实组件源码。反面实现有意保留被讨论的问题。</p></main>);
