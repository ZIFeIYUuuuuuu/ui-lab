import React,{useRef,useState} from 'react'
import {autoUpdate,flip,offset,shift,size,useFloating,useDismiss,useInteractions} from '@floating-ui/react'
import {Command} from 'cmdk'

const regions={'亚洲':['上海','东京','新加坡'],'欧洲':['伦敦','巴黎'],'美洲':['纽约','洛杉矶']}
export default function TimezoneSelect({groups=regions,onChange}){
 const [value,setValue]=useState(Object.values(groups)[0][0]),[open,setOpen]=useState(false)
 const search=useRef(null)
 const {refs,floatingStyles,context}=useFloating({open,onOpenChange:setOpen,whileElementsMounted:autoUpdate,placement:'bottom-start',middleware:[offset(5),flip(),shift({padding:6}),size({padding:6,apply({availableHeight,rects,elements}){Object.assign(elements.floating.style,{width:rects.reference.width+'px',maxHeight:availableHeight+'px'})}})]})
 const {getReferenceProps,getFloatingProps}=useInteractions([useDismiss(context)])
 function close(){setOpen(false);refs.domReference.current?.focus()}
 return <><button className="zone" ref={refs.setReference} {...getReferenceProps({onClick:()=>setOpen(!open),onKeyDown:e=>{if(e.key==='ArrowDown'){e.preventDefault();setOpen(true)}}})} aria-expanded={open} aria-haspopup="listbox"><span aria-hidden="true">◎</span> {value}<span aria-hidden="true">⌄</span></button>{open&&<div className="popup" ref={refs.setFloating} style={floatingStyles} {...getFloatingProps({onKeyDown:e=>{if(e.key==='Escape')close()},onBlur:e=>{if(!e.currentTarget.contains(e.relatedTarget)&&e.relatedTarget!==refs.domReference.current)setOpen(false)}})}><Command loop label="选择时区"><Command.Input autoFocus ref={search} placeholder="搜索城市…" aria-label="搜索城市"/><Command.List><Command.Empty>没有匹配的城市</Command.Empty>{Object.entries(groups).map(([region,cities])=><Command.Group key={region} heading={region}>{cities.map(city=><Command.Item key={city} value={city} onSelect={()=>{setValue(city);onChange?.(city);close()}}>{city}{city===value&&' ✓'}</Command.Item>)}</Command.Group>)}</Command.List></Command></div>}</>
}
