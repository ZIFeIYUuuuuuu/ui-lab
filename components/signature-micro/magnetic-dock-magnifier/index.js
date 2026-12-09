const apps=[
 ['访达','#92daff','#438fe2','<path fill="#ccefff" d="M32 0h32v64H29l3-27h-8z"/><path d="M17 20v6m27-6v6M14 40q18 15 37-1" fill="none" stroke="#20435d" stroke-width="3"/>'],
 ['邮件','#74caff','#447ae6','<rect x="9" y="17" width="46" height="32" rx="5" fill="white"/><path d="m11 19 21 17 21-17" fill="none" stroke="#579be9" stroke-width="3"/>'],
 ['日历','#fff','#dddce3','<path d="M0 0h64v17H0" fill="#e55653"/><text x="32" y="51" text-anchor="middle" font-family="Arial" font-size="35" fill="#242530">09</text>'],
 ['音乐','#ff828b','#d92d51','<path fill="white" d="M26 18l23-5v31c0 9-15 11-15 3 0-5 5-7 10-7V23l-13 3v22c0 9-15 11-15 3 0-5 5-7 10-7z"/>'],
 ['时钟','#484954','#171821','<circle cx="32" cy="32" r="23" fill="#f5f1e9"/><path d="M32 15v17l12 6" fill="none" stroke="#252631" stroke-linecap="round" stroke-width="4"/><path d="m32 32-12 13" stroke="#df7040" stroke-width="2"/>'],
 ['备忘录','#fff','#e9e4dc','<path d="M0 0h64v18H0" fill="#f2c756"/><path d="M12 29h40M12 38h40M12 47h29" stroke="#bbb6aa" stroke-width="2"/>'],
 ['终端','#484b57','#191c24','<path d="m13 21 12 11-12 10m17 2h16" fill="none" stroke="#f3f0e7" stroke-width="4"/>']
];
export function mount(root){
 const dock=document.createElement('nav');dock.ariaLabel='应用程序';root.append(dock);
 const buttons=apps.map(([name,a,b,icon])=>{
 const btn=document.createElement('button');btn.ariaLabel=name;btn.style.setProperty('--a',a);btn.style.setProperty('--b',b);
 btn.innerHTML='<svg aria-hidden="true" viewBox="0 0 64 64">'+icon+'</svg><span>'+name+'</span>';
 btn.onclick=()=>{btn.dataset.running='';btn.ariaLabel=name+'，运行中';if(!matchMedia('(prefers-reduced-motion: reduce)').matches)btn.firstChild.animate([{transform:'translateY(0)'},{transform:'translateY(-16px)',offset:.32},{transform:'translateY(0)',offset:.63},{transform:'translateY(-5px)',offset:.81},{transform:'translateY(0)'}],450)};
 dock.append(btn);return btn
 });
 let frame=0,point=null;
 function render(){
 frame=0;const rects=buttons.map(btn=>btn.getBoundingClientRect());
 let nearest=-1,min=Infinity;
 rects.forEach((r,i)=>{const dist=point===null?Infinity:Math.abs(point-r.left-r.width/2);if(dist<min){min=dist;nearest=i}
 const scale=1+.53*Math.exp(-.5*(dist/Math.min(46,innerWidth*.09))**2);
 buttons[i].style.setProperty('--s',scale)});
 buttons.forEach((btn,i)=>btn.classList.toggle('active',i===nearest))
 }
 function update(x){point=x;if(!frame)frame=requestAnimationFrame(render)}
 dock.onpointermove=e=>update(e.clientX);dock.onpointerleave=()=>update(null)
}
