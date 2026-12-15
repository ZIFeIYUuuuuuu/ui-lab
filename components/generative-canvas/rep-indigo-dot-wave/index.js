import * as THREE from 'three'

const fog = `
  varying vec2 uvScreen;
  uniform float time;
  float glow(vec2 p, vec2 center, vec2 radius) {
    vec2 delta = (p-center)/radius;
    return exp(-dot(delta,delta));
  }
  void main(){
    vec2 p = uvScreen;
    float sway = .035*sin(time*.23);
    vec3 col = mix(vec3(18,28,49),vec3(50,50,79),p.y);
    col += vec3(19,24,35)*glow(p,vec2(-.06,.31+sway),vec2(.31,.45));
    col += vec3(47,52,68)*glow(p,vec2(1.07,.56-sway),vec2(.43,.41));
    col += vec3(62,68,92)*glow(p,vec2(.23+sway,1.09),vec2(.42,.24));
    col += vec3(55,57,68)*glow(p,vec2(1.02,1.09+sway),vec2(.56,.34));
    float grain = fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
    gl_FragColor = vec4((col+3.*(grain-.5))/255.,1.);
  }
`

const wave = `
  uniform float time, aspect, size;
  uniform vec3 mouse;
  varying float light;
  void main(){
    float x = position.x, z = position.z;
    float h = .092*sin(x*5.+z*3.+time*.36)
            + .046*cos(x*9.-z*6.-time*.28)
            + .018*sin(x*18.+z*7.+time*.51);
    vec3 world = vec3(x, .6-z+h, -1.-.54*z);
    vec4 clip = projectionMatrix * vec4(world,1.);
    vec2 p = clip.xy/clip.w;
    float r = length((p-mouse.xy)*vec2(aspect,1.));
    float ripple = exp(-8.*r*r)*cos(17.*r-time*2.)*mouse.z;
    p.y += ripple*.052;
    p += mouse.xy*mouse.z*.019/clip.w;
    gl_Position = vec4(p*clip.w,clip.zw);
    vec2 d = (p-vec2(-.92,-.42+.08*sin(time*.37)))/vec2(.42,.29);
    vec2 e = (p-vec2(.47,-.74+.09*cos(time*.33)))/vec2(.46,.34);
    float peak = exp(-dot(d,d))+exp(-dot(e,e));
    light = (.034+.082*p.x*p.x+.35*peak+.08*abs(ripple))
          * smoothstep(0.,1.14,z)*(.82+1.8*h);
    gl_PointSize = max(1.,size*(.76+.31*peak)/clip.w);
  }
`

export function mount(canvas, { stage = 'dark' } = {}) {
  canvas.dataset.stage = stage
  const renderer = new THREE.WebGLRenderer({canvas})
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(90, 1, .1, 10)
  const mouse = new THREE.Vector3()
  const target = mouse.clone()
  const uniforms = {
    time: {value: 0}, mouse: {value: mouse}, size: {value: 1}, aspect: {value: 1}
  }
  const background = new THREE.Mesh(new THREE.PlaneGeometry(2,2), new THREE.ShaderMaterial({
    uniforms, depthWrite: false, fragmentShader: fog,
    vertexShader: `varying vec2 uvScreen;
      void main(){
        uvScreen = vec2(uv.x,1.-uv.y);
        gl_Position = vec4(position.xy,0.,1.);
      }`
  }))
  background.frustumCulled = false
  scene.add(background)

  const geometry = new THREE.BufferGeometry()
  const points = new THREE.Points(geometry, new THREE.ShaderMaterial({
    uniforms, vertexShader: wave, transparent: true, depthWrite: false,
    fragmentShader: `varying float light;
      void main(){
        float a = 1.-smoothstep(.12,.5,length(gl_PointCoord-.5));
        gl_FragColor = vec4(.91,.94,1.,a*light);
      }`
  }))
  points.frustumCulled = false
  scene.add(points)

  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  let frame, last
  function draw(now) {
    const dt = Math.min(.05,(now-last)/1000 || 0)
    last = now
    if (!motion.matches) {
      uniforms.time.value += dt
      mouse.lerp(target,1-Math.exp(-7*dt))
      frame = requestAnimationFrame(draw)
    } else mouse.set(0,0,0)
    renderer.render(scene,camera)
  }
  function restart() {
    cancelAnimationFrame(frame)
    draw(performance.now())
  }
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight
    if (!w || !h) return
    renderer.setPixelRatio(Math.min(devicePixelRatio,2))
    renderer.setSize(w,h,false)
    uniforms.aspect.value = w/h
    uniforms.size.value = Math.max(3.7,Math.min(w,h)*.0084)*renderer.getPixelRatio()
    // Sample more widely in depth as the projected rows converge.
    const positions = []
    const spacing = Math.max(4.6,Math.min(w,h)/101)
    for (let z=0; z<4.1; z+=spacing*(1+.54*z)**2/(.65*h)) {
      const count = Math.ceil(w*(1+.54*z)/(3.6*spacing))
      for(let i=-count;i<=count;i++) positions.push(i*3.6*spacing/w,0,z)
    }
    geometry.dispose()
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3))
    restart()
  }
  function move(event) {
    target.set(2*event.offsetX/canvas.clientWidth-1,1-2*event.offsetY/canvas.clientHeight,1)
  }
  function leave() { target.z = 0 }
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  motion.addEventListener('change',restart)
  canvas.addEventListener('pointermove',move)
  canvas.addEventListener('pointerleave',leave)
  return () => {
    observer.disconnect()
    cancelAnimationFrame(frame)
    motion.removeEventListener('change',restart)
    canvas.removeEventListener('pointermove',move)
    canvas.removeEventListener('pointerleave',leave)
    for (const mesh of scene.children) {
      mesh.geometry.dispose()
      mesh.material.dispose()
    }
    renderer.dispose()
  }
}
