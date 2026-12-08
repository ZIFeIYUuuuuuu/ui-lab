const params = new URLSearchParams(location.search);
document.body.classList.toggle('compact',params.has('embed') || params.get('preview')==='card');
const commands=[['H₂','二级标题','heading','h2'],['☑','待办清单','todo','label'],['◈','提示框','callout','blockquote'],['⌘','代码片段','code','pre']];
let matches=[],selected=0,target;
function show(){
 const sel=getSelection();
 const node=sel.anchorNode;
 if(node?.nodeType!==3 || !doc.contains(node)){menu.hidden=true;return}
 const prefix=node.data.slice(0,sel.anchorOffset);
 const hit=prefix.match(/\/([^\s/]*)$/);
 if(!hit){menu.hidden=true;return}
 target=document.createRange();target.setStart(node,hit.index);target.setEnd(node,sel.anchorOffset);
 matches=commands.filter(c=>c.join(' ').toLowerCase().includes(hit[1].toLowerCase()));
 selected=0;menu.hidden=false;paint();
 const box=sel.getRangeAt(0).getBoundingClientRect();
 menu.style.left=Math.max(4,Math.min(box.left,innerWidth-180))+'px';
 menu.style.top=Math.min(box.bottom+2,innerHeight-menu.offsetHeight-3)+'px';
}
function paint(){
 menu.replaceChildren();
 matches.forEach((c,i)=>{
 if(!i || (c===commands[3] && i)){const group=document.createElement('small');group.textContent=c===commands[3]?'技术块':'基础块';menu.append(group)}
 const b=document.createElement('button');b.textContent=c[0]+'　'+c[1];b.classList.toggle('active',i===selected);b.onmousedown=e=>e.preventDefault();b.onclick=()=>insert(c);menu.append(b);
 });if(!matches.length)menu.textContent='没有匹配的内容块';
}
function insert(c){
 const line=target.startContainer.parentElement.closest('[contenteditable]');
 target.deleteContents();const block=document.createElement(c[3]);const field=c[3]==='label'?document.createElement('span'):block;
 if(field!==block){const check=document.createElement('input');check.type='checkbox';block.append(check,field)}
 field.contentEditable='true';field.textContent=c[1];line.after(block);menu.hidden=true;field.focus();getSelection().selectAllChildren(field);
}
doc.oninput=show;
doc.onkeydown=e=>{
 if(menu.hidden || e.isComposing)return;
 if(e.key==='Escape'){menu.hidden=true;return}
 if(!matches.length)return;
 if(['ArrowDown','ArrowUp','Enter'].includes(e.key)){e.preventDefault();if(e.key==='Enter')insert(matches[selected]);else{selected=(selected+(e.key==='ArrowDown'?1:-1)+matches.length)%matches.length;paint()}}
};
hint.onclick=()=>{const field=doc.querySelector('[contenteditable]');field.focus();getSelection().selectAllChildren(field);getSelection().collapseToEnd();document.execCommand('insertText',false,'/');};
document.addEventListener('pointerdown',e=>{if(!menu.contains(e.target))menu.hidden=true});
