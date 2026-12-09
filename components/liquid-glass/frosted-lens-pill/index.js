const vertex = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
const fragment = `#version 300 es
precision highp float;
uniform sampler2D scene;
uniform vec2 size,center,halfBox;
uniform float power;
out vec4 color;
void main(){
 vec2 uv=vec2(gl_FragCoord.x/size.x,1.-gl_FragCoord.y/size.y);
 vec2 p=uv*size-center;
 float r=halfBox.y;
 vec2 q=p-vec2(clamp(p.x,-halfBox.x+r,halfBox.x-r),0.);
 float t=length(q)/r;
 vec3 c=texture(scene,uv).rgb;
 if(t<1.){
 vec2 n=q/max(length(q),.001);
 vec2 bend=n*r*power*pow(t,2.8)/size;
 c=vec3(texture(scene,uv-bend*1.055).r,texture(scene,uv-bend).g,texture(scene,uv-bend*.945).b);
 float rim=pow(t,11.)*(.12+.85*pow(abs(dot(n,normalize(vec2(-.65,-1.)))),3.));
 c=c*.9+vec3(.065,.063,.07)+rim;
 }
 color=vec4(c,1);
}`;
export function mount(root){
 const make=tag=>root.appendChild(document.createElement(tag));
 const base=make('canvas'), surface=make('canvas'), lens=make('button'), label=make('small');
 const ctx=base.getContext('2d'), gl=surface.getContext('webgl2',{alpha:false});
 let program;
 if(gl){
 program=gl.createProgram();
 for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
 const shader=gl.createShader(type);gl.shaderSource(shader,src);gl.compileShader(shader);gl.attachShader(program,shader)}
 gl.linkProgram(program);gl.useProgram(program);
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
 for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);
 for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
 lens.className='optical'
 }else surface.hidden=true;
 let x=.59,y=.48,level=1,w,h,d;
 function draw(){
 const a=lens.offsetWidth/2,b=lens.offsetHeight/2;
 x=Math.min(1-a/w,Math.max(a/w,x));y=Math.min(1-b/h,Math.max(b/h,y));
 lens.style.left=x*100+'%';lens.style.top=y*100+'%';
 label.textContent='拖动透镜   /   点击切换   ·   '+['弱','中','强'][level];lens.ariaLabel=label.textContent;
 if(gl){const loc=k=>gl.getUniformLocation(program,k);
 gl.uniform2f(loc('size'),surface.width,surface.height);gl.uniform2f(loc('center'),x*surface.width,y*surface.height);
 gl.uniform2f(loc('halfBox'),a*d,b*d);gl.uniform1f(loc('power'),[.24,.55,.92][level]);gl.drawArrays(gl.TRIANGLES,0,3)}
 else lens.style.backdropFilter='blur('+(1+level*2)+'px)'
 }
 new ResizeObserver(()=>{
 w=root.clientWidth;h=root.clientHeight;d=Math.min(devicePixelRatio,2);
 for(const el of [base,surface]){el.width=Math.round(w*d);el.height=Math.round(h*d)}
 ctx.setTransform(d,0,0,d,0,0);ctx.fillStyle='#202024';ctx.fillRect(0,0,w,h);
 ctx.strokeStyle='#39383e';ctx.beginPath();
 for(let i=0;i<w;i+=30){ctx.moveTo(i,0);ctx.lineTo(i,h)}
 for(let i=0;i<h;i+=30){ctx.moveTo(0,i);ctx.lineTo(w,i)}ctx.stroke();
 ctx.fillStyle='#f1ecdf';ctx.font='italic '+Math.min(w*.26,h*.53)+'px Georgia';ctx.fillText('Optics',w*.09,h*.61);
 if(gl){gl.viewport(0,0,surface.width,surface.height);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,base)}draw()
 }).observe(root);
 let drag,moved;
 lens.onpointerdown=e=>{drag=[e.clientX,e.clientY,x,y];moved=false;lens.setPointerCapture(e.pointerId)};
 lens.onpointermove=e=>{if(!drag)return;const dx=e.clientX-drag[0],dy=e.clientY-drag[1];if(Math.hypot(dx,dy)>3)moved=true;x=drag[2]+dx/w;y=drag[3]+dy/h;draw()};
 lens.onlostpointercapture=()=>drag=null;
 lens.onclick=e=>{if(!e.detail||!moved){level=(level+1)%3;draw()}};
 lens.onkeydown=e=>{if(e.key.startsWith('Arrow')){e.preventDefault();x+=({'ArrowRight':12,'ArrowLeft':-12}[e.key]||0)/w;y+=({'ArrowDown':12,'ArrowUp':-12}[e.key]||0)/h;draw()}}
}
