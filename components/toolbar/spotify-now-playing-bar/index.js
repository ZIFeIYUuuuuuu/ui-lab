const params = new URLSearchParams(location.search);
document.body.classList.toggle('compact',params.has('embed') || params.get('preview')==='card');
const tracks=[['Quiet Orbit',220],['Moss Garden',196],['After Rain',247]];
const player=new Audio();
const buttons=document.querySelectorAll('nav button');
const seek=document.querySelector('#seek');
let track=0;
function loadTrack(){
 const [name,root]=tracks[track];
 document.querySelector('#title').textContent=name;
 document.querySelector('#cover').style.filter='hue-rotate('+track*55+'deg)';
 // Render a short original arpeggio to PCM so seeking uses the native media clock.
 const rate=8000,count=48*rate,buffer=new ArrayBuffer(44+2*count),view=new DataView(buffer);
 function tag(offset,s){for(let i=0;i<s.length;i++)view.setUint8(offset+i,s.charCodeAt(i))}
 tag(0,'RIFF');view.setUint32(4,36+2*count,true);tag(8,'WAVE');tag(12,'fmt ');view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true);view.setUint32(24,rate,true);view.setUint32(28,2*rate,true);view.setUint16(32,2,true);view.setUint16(34,16,true);tag(36,'data');view.setUint32(40,2*count,true);
 const notes=[0,7,12,4,7,14,12,4];
 for(let i=0;i<count;i++){const t=i/rate,beat=t%.5,f=root*2**(notes[Math.floor(t*2)%8]/12);view.setInt16(44+2*i,4300*Math.sin(2*Math.PI*f*beat)*Math.sin(Math.PI*beat*2)*Math.exp(-4*beat),true)}
 if(player.src)URL.revokeObjectURL(player.src);
 player.src=URL.createObjectURL(new Blob([buffer],{type:'audio/wav'}));seek.max=48;update();
}
function update(){seek.value=player.currentTime;document.querySelector('output').textContent='0:'+String(Math.floor(player.currentTime)).padStart(2,'0');document.body.classList.toggle('playing',!player.paused);buttons[1].textContent=player.paused?'▶':'Ⅱ';buttons[1].ariaLabel=player.paused?'播放':'暂停'}
function switchTrack(step){track=(track+step+tracks.length)%tracks.length;loadTrack();player.play()}
buttons[0].onclick=()=>switchTrack(-1);buttons[1].onclick=()=>player.paused?player.play():player.pause();buttons[2].onclick=()=>switchTrack(1);
player.onended=()=>switchTrack(1);player.ontimeupdate=player.onplay=player.onpause=update;
seek.oninput=()=>{player.currentTime=Number(seek.value);update()};loadTrack();
