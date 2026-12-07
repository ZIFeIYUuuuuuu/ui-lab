const scene = document.querySelector('.scene');
const lens = document.querySelector('.lens');
const plate = document.querySelector('.plate');
const ctx = scene.getContext('2d');
const gl = lens.getContext('webgl2');
let x=.49,y=.31, drag;
let paintLens;
if(gl){
  const program=gl.createProgram();
  const shaders=[
    [gl.VERTEX_SHADER,'#version 300 es\nvoid main(){ vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0,1);}'],
    [gl.FRAGMENT_SHADER,`#version 300 es
precision highp float;
uniform sampler2D art;
uniform vec2 size,center,halfSize;
uniform float radius;
out vec4 color;
void main(){
 vec2 p=vec2(gl_FragCoord.x,size.y-gl_FragCoord.y);
 vec2 delta=p-center;
 vec2 q=abs(delta)-halfSize+radius;
 float d=length(max(q,0.))+min(max(q.x,q.y),0.)-radius;
 if(d>0.)discard;
 float rim=exp(d/(radius*.66));
 vec2 bend=delta*(.07+.12*rim);
 vec2 uv=(p-bend)/size;
 vec2 fringe=bend*.045/size;
 color=vec4(texture(art,uv-fringe).r,texture(art,uv).g,texture(art,uv+fringe).b,1.);
 color.rgb=color.rgb*.91+.048+rim*rim*.25;
}`]
  ];
  for(const [type,source] of shaders){
    const shader=gl.createShader(type);
    gl.shaderSource(shader,source);gl.compileShader(shader);gl.attachShader(program,shader);
  }
  gl.linkProgram(program);
  if(gl.getProgramParameter(program,gl.LINK_STATUS)){
    gl.useProgram(program);
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    paintLens=(upload)=>{
      if(upload)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,scene);
      const w=lens.width,h=lens.height;
      gl.viewport(0,0,w,h);
      gl.uniform2f(gl.getUniformLocation(program,'size'),w,h);
      gl.uniform2f(gl.getUniformLocation(program,'center'),(x+.21)*w,(y+.27)*h);
      gl.uniform2f(gl.getUniformLocation(program,'halfSize'),.21*w,.27*h);
      gl.uniform1f(gl.getUniformLocation(program,'radius'),21*w/lens.clientWidth);
      gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,3);
    };
  }
}
plate.classList.toggle('fallback',!paintLens);
function position(upload=false){
  x=Math.min(.58,Math.max(0,x));y=Math.min(.46,Math.max(0,y));
  plate.style.left=x*100+'%';plate.style.top=y*100+'%';
  paintLens?.(upload);
}
function resize(){
  const w=scene.width=lens.width=Math.round(scene.clientWidth*devicePixelRatio);
  const h=scene.height=lens.height=Math.round(scene.clientHeight*devicePixelRatio);
  ctx.fillStyle='#202022';ctx.fillRect(0,0,w,h);
  ctx.strokeStyle='#3d3d40';
  ctx.beginPath();
  for(let i=0;i<=16;i++){ctx.moveTo(i*w/16,0);ctx.lineTo(i*w/16,h);ctx.moveTo(0,i*w/16);ctx.lineTo(w,i*w/16)}
  ctx.stroke();ctx.fillStyle='#edeef0';ctx.font='bold '+w*.22+'px Helvetica, sans-serif';
  ctx.fillText('Optics.',w*.05,h*.66);
  ctx.font=w*.024+'px monospace';ctx.fillText('REFRACTION STUDY',w*.055,h*.16);
  position(true);
}
new ResizeObserver(resize).observe(scene);
plate.onpointerdown=e=>{drag=[e.clientX,e.clientY,x,y];plate.setPointerCapture(e.pointerId)};
plate.onpointermove=e=>{
  if(!drag)return;
  x=drag[2]+(e.clientX-drag[0])/scene.clientWidth;
  y=drag[3]+(e.clientY-drag[1])/scene.clientHeight;position();
};
plate.onlostpointercapture=()=>drag=null;
plate.onkeydown=e=>{
  const delta={ArrowRight:[.02,0],ArrowLeft:[-.02,0],ArrowUp:[0,-.02],ArrowDown:[0,.02]}[e.key];
  if(delta){e.preventDefault();x+=delta[0];y+=delta[1];position()}
};
