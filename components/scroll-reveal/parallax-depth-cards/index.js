export function mount(root){
 root.innerHTML='<div class="bar"><strong>形态图录</strong><small>FORM STUDIES</small></div><div class="gallery" tabindex="0" aria-label="滚动浏览形态图录"></div>';
 const gallery=root.lastElementChild;
 for(const [index,title] of ["同心轨道","斜向切面","水平波纹"].entries()){
  const card=document.createElement("article");
  card.innerHTML='<i aria-hidden="true"></i><div><small>PLATE 0'+(index+1)+'</small><h2>'+title+'</h2></div>';
  gallery.append(card);
 }
 function draw(){
  const top=gallery.getBoundingClientRect().top;
  for(const card of gallery.children){
   const offset=card.getBoundingClientRect().top-top;
   card.style.setProperty("--back",Math.max(-28,Math.min(28,offset*.18))+"px");
   card.style.setProperty("--front",Math.max(-9,Math.min(9,-offset*.06))+"px");
  }
 }
 gallery.addEventListener("scroll",draw,{passive:true});draw();
}
