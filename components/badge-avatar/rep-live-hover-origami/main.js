const reduced=matchMedia('(prefers-reduced-motion: reduce)')

const names=['Amazon','Google','Meta','Github','Twitch']
const colors=['#ffb86a','#7bf1a8','#8ec5ff','white','#dab2ff']
const button=document.querySelector('button')
let index=0,busy=false
function fit(){button.style.zoom=Math.min(1,innerWidth/256,innerHeight/200)}
fit();addEventListener('resize',fit)
function half(bottom){
  const part=document.createElement('span'),icon=new Image(60,60)
  icon.src='assets/'+names[index]+'.svg';icon.alt=names[index]
  part.append(icon);part.style.background=colors[index]
  if(bottom)part.className='bottom'
  button.append(part)
  return part
}
let upper=half(false),lower=half(true)
async function next(){
  if(busy)return
  busy=true
  const oldUpper=upper,oldLower=lower
  index=(index+1)%names.length
  upper=half(false);lower=half(true)
  oldUpper.style.zIndex=1;lower.style.zIndex=2
  if(!reduced.matches){
    const timing={duration:1500,easing:'ease-in-out',fill:'both'}
    await Promise.all([oldUpper.animate({transform:['rotateX(0deg)','rotateX(-180deg)']},timing).finished,
      lower.animate({transform:['rotateX(180deg)','rotateX(0deg)']},timing).finished])
  }
  oldUpper.remove();oldLower.remove();lower.style.zIndex=''
  busy=false
}
button.onclick=next
setInterval(()=>{if(!reduced.matches&&!document.hidden)next()},2500)
