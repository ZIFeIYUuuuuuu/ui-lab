const root=document.querySelector('main')
const chapters=[
 ['建立阅读顺序','先把标题、摘要和正文按阅读顺序排好。字号与行距共同决定读者在哪一行停留。'],
 ['控制行的长度','正文过宽时，视线从行尾返回下一行容易错位。为文章设置最大宽度，并在窄屏保留内边距。'],
 ['划分内容层次','段落之间留出呼吸空间，相邻的小标题与正文靠近，让读者自然识别它们的关系。'],
 ['保留阅读位置','返回文章时恢复此前的位置。较长的文章可以用阅读进度帮助读者判断剩余篇幅。']]
root.innerHTML='<article tabindex="0" aria-label="阅读排版指南"><small>设计手册　/　排版</small><h1>阅读的节奏</h1></article><button aria-label="回到顶部" hidden><svg width="26" height="26" viewBox="0 0 26 26"><circle class="track" cx="13" cy="13" r="11"/><circle class="progress" cx="13" cy="13" r="11" pathLength="100"/><path d="M13 18V8m-4 4 4-4 4 4"/></svg><output></output></button>'
const article=root.querySelector('article'),button=root.querySelector('button')
for(const [title,body] of chapters){const h=document.createElement('h2'),p=document.createElement('p');h.textContent=title;p.textContent=body;article.append(h,p)}
function update(){const range=article.scrollHeight-article.clientHeight
 const pct=range?Math.min(100,100*article.scrollTop/range):0
 button.hidden=article.scrollTop<Math.min(42,range*.2)||range===0
 root.querySelector('.progress').style.strokeDashoffset=100-pct
 root.querySelector('output').textContent=Math.round(pct)+'%'
}
article.onscroll=update
new ResizeObserver(update).observe(article)
button.onclick=()=>{article.focus({preventScroll:true});article.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})}
