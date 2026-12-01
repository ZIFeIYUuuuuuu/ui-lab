import React,{useState} from 'react';
import {demos} from './registry';
export default function ExampleStage({unit,variant='recommended',minimal=false,exampleId=null}){
 const [replay,setReplay]=useState(0),[duration,setDuration]=useState(unit.id.includes('toast')?5000:unit.id.includes('css-hover')?300:220);
 const example=unit[variant==='avoid'?'avoidExamples':variant==='comparison'?'comparisonExamples':'recommendedExamples'].find(e=>!exampleId||e.id===exampleId),Demo=demos['/'+example.sourcePath];
 return <div className={'example-stage '+variant}>{!minimal&&<div className="stage-top"><span className="stage-label">{variant==='recommended'?'推荐实现':variant==='avoid'?'反面实现':'并排对照'}</span><div className="stage-tools"><button onClick={()=>setReplay(x=>x+1)}>重放</button><a href={'/'+example.path} target="_blank" rel="noreferrer">独立页面</a></div></div>}{!minimal&&unit.parameters.duration&&<label className="duration-label">{unit.id.includes('toast')?'自动关闭':'过渡时间'} {duration}ms<input aria-label="演示时间" type="range" min={unit.id.includes('toast')?1000:100} max={unit.id.includes('toast')?10000:600} step={unit.id.includes('toast')?1000:20} value={duration} onChange={e=>setDuration(+e.target.value)}/></label>}<div className="stage-content"><Demo key={replay} duration={duration}/></div></div>
}
