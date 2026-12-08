const rows=[
  [['F','Figma','界面设计与协作','#975cc3'],['L','Linear','问题追踪与迭代','#6967cd'],['N','Notion','文档与项目笔记','#555'],['P','Penpot','开源矢量设计','#337c69']],
  [['R','Raycast','键盘启动与搜索','#c75452'],['A','Arc','浏览器工作空间','#8173b6'],['V','Vercel','构建与部署','#3f4854'],['B','Blender','三维建模与渲染','#b47838']]
]
export function mount(root){
  root.classList.add('magic-study','tool-wall')
  rows.forEach(items=>{
    const row=document.createElement('div')
    row.className='tool-row';row.tabIndex=0
    const cards=items.map(([icon,title,detail,color])=>'<article><b style="background:'+color+'">'+icon+'</b><div><strong>'+title+'</strong><small>'+detail+'</small></div></article>').join('')
    row.innerHTML='<div class="tool-strip"><div>'+cards+'</div><div aria-hidden="true">'+cards+'</div></div>'
    root.append(row)
  })
}
