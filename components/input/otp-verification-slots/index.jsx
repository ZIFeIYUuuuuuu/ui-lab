import React,{useId,useRef,useState} from 'react'

export default function VerificationSlots({onComplete}) {
 const [digits,setDigits]=useState(Array(6).fill(''))
 const fields=useRef([]), hint=useId()
 const code=digits.join(''),invalid=code==='000000'
 function focus(index){fields.current[Math.max(0,Math.min(5,index))].focus()}
 function write(index,text){
   const values=text.replace(/\D/g,'').slice(0,6)
   if(text&&!values)return
   const start=values.length===6?0:index
   const next=[...digits]
   next.splice(start,Math.max(1,values.length),...(values||['']))
   next.length=6
   setDigits(next)
   focus(start+values.length)
   if(next.join('').length===6)onComplete?.(next.join(''))
 }
 return <><div className={'slots '+(invalid?'invalid':'')} role="group" aria-label="六位验证码">{digits.map((v,i)=><input key={i} ref={el=>fields.current[i]=el} value={v} inputMode="numeric" autoComplete={i===0?'one-time-code':'off'} aria-label={'第 '+(i+1)+' 位'} aria-describedby={hint} aria-invalid={invalid} onFocus={e=>e.target.select()} onClick={e=>e.target.select()} onPaste={e=>{e.preventDefault();write(i,e.clipboardData.getData('text'))}} onChange={e=>write(i,e.target.value)} onKeyDown={e=>{
 if(['ArrowLeft','ArrowRight','Backspace'].includes(e.key)){e.preventDefault();if(e.key==='Backspace')write(v?i:Math.max(0,i-1),'');else focus(i+(e.key==='ArrowRight'?1:-1))}
 else if(/^\d$/.test(e.key)&&!e.ctrlKey&&!e.metaKey){e.preventDefault();write(i,e.key)}
 }}/>)}</div><p id={hint} role="status">{invalid?'验证码有误，请重新输入':code.length===6?'校验通过':'输入或粘贴 6 位验证码'}</p></>
}
