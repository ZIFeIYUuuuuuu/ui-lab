import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import shaders from './assets/shaders.json';

// Scene shaders, geometry, textures and the Full glitch preset were inspected
// on the public reference. The standalone orchestration replaces its app runtime.
const asset = name => new URL(`./assets/${name}`, import.meta.url).href;
const canvas = document.querySelector('#scene');
const message = document.querySelector('.message');
const reopen = document.querySelector('.reopen');
const motion = document.querySelector('.motion');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let paused = reducedMotion.matches;
let replay;

function showMessage() {
  message.hidden = true;
  reopen.hidden = true;
  requestAnimationFrame(() => {
    message.hidden = false;
    replay?.();
  });
}
function hideMessage() {
  message.hidden = true;
  reopen.hidden = false;
  reopen.focus({ preventScroll: true });
}
document.querySelector('.brand').addEventListener('click', showMessage);
document.querySelector('.close').addEventListener('click', hideMessage);
reopen.addEventListener('click', showMessage);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !message.hidden) hideMessage();
});
function syncMotion() {
  document.body.classList.toggle('paused', paused);
  motion.setAttribute('aria-pressed', String(paused));
  motion.setAttribute('aria-label', `${paused ? 'Play' : 'Pause'} background animation`);
  motion.title = `${paused ? 'Play' : 'Pause'} animation`;
}
motion.addEventListener('click', () => { paused = !paused; syncMotion(); });
reducedMotion.addEventListener('change', () => { paused = reducedMotion.matches; syncMotion(); });
syncMotion();

async function createScene() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0);
  const camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, .1, 300);
  scene.add(camera);
  const loader = new THREE.TextureLoader();
  const [source, pattern, ascii, model] = await Promise.all([
    loader.loadAsync(asset('bg_5.png')),
    loader.loadAsync(asset('landingpage-pattern.png')),
    loader.loadAsync(asset('ascii.png')),
    new GLTFLoader().loadAsync(asset('splitplane.gltf')),
  ]);

  // The reference fits its source into a 2048² canvas with a grey surround.
  const imageCanvas = document.createElement('canvas');
  imageCanvas.width = imageCanvas.height = 2048;
  const ctx = imageCanvas.getContext('2d');
  const image = source.image;
  const scale = Math.min(2048 / image.width, 2048 / image.height);
  ctx.fillStyle = '#666666';
  ctx.fillRect(0, 0, 2048, 2048);
  ctx.drawImage(image, (2048 - image.width * scale) / 2, (2048 - image.height * scale) / 2, image.width * scale, image.height * scale);
  const sourceTexture = new THREE.CanvasTexture(imageCanvas);
  sourceTexture.colorSpace = THREE.SRGBColorSpace;
  source.dispose();
  pattern.minFilter = pattern.magFilter = THREE.NearestFilter;
  pattern.wrapS = pattern.wrapT = THREE.RepeatWrapping;
  ascii.wrapS = ascii.wrapT = THREE.RepeatWrapping;
  ascii.colorSpace = THREE.SRGBColorSpace;

  function makeMaterial(shader, texture, settings) {
    const defaults = {
      sourceTexture: texture, maskTexture: pattern, defaultColor: new THREE.Color(0), sourceAspect: 1,
      resolution: new THREE.Vector2(innerWidth, innerHeight), isBloomRender: 0, time: 0,
      globalStrength: 1, blockNoiseTimescale: .33, blockNoiseAmount: .29,
      rgbWaveTimescale: 0, rgbWaveAmount: 0, shakeTimescale: 0, shakeAmount: 0,
      whiteNoiseAmount: 0, verticalPixelSmudgeAmount: 0, quadOffset: new THREE.Vector3(.71, 0, .01),
      quadRandomColor: .005, quadExtraNoise: 0, shuffleGridSize: new THREE.Vector2(53, 3),
      shuffleAmount: 0, shuffleKeepInCenter: 1, sourceThreshold: 0, linesAmount: 0,
      saturation: 0, opacity: .5,
      ...settings,
    };
    return new THREE.RawShaderMaterial({
      transparent: true, depthWrite: true,
      uniforms: Object.fromEntries(Object.entries(defaults).map(([key, value]) => [key, { value }])),
      vertexShader: shader.vertex,
      fragmentShader: shader.fragment,
    });
  }
  const imageMaterial = makeMaterial(shaders.plane, sourceTexture);
  const patternMaterial = makeMaterial(shaders.noise, pattern, {
    blockNoiseTimescale: .2, blockNoiseAmount: .8, quadOffset: new THREE.Vector3(),
    quadRandomColor: 0, shuffleGridSize: new THREE.Vector2(4, 4), shuffleAmount: .5,
    sourceThreshold: .2, shakeTimescale: 1,
  });
  function createPlane(material, depth, renderOrder) {
    const geometry = model.scene.children[0].geometry.clone();
    const colors = [];
    const color = new THREE.Color();
    for (let i = 0; i < geometry.getAttribute('position').count; i += 4) {
      color.setHex(0xffffff * Math.random());
      for (let j = 0; j < 4; j++) colors.push(color.r, color.g, color.b);
    }
    geometry.setAttribute('randomColor', new THREE.Float32BufferAttribute(colors, 3));
    const mesh = new THREE.Mesh(geometry, material);
    mesh.rotation.x = Math.PI / 2;
    mesh.scale.setScalar(2);
    mesh.renderOrder = renderOrder;
    const group = new THREE.Group();
    group.position.z = depth;
    group.add(mesh);
    scene.add(group);
    return group;
  }
  createPlane(patternMaterial, -.1, 0);
  const imageGroup = createPlane(imageMaterial, 0, 100);

  const target = new THREE.WebGLRenderTarget(innerWidth, innerHeight, {
    minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter,
    type: THREE.HalfFloatType, stencilBuffer: true, colorSpace: THREE.LinearSRGBColorSpace,
  });
  const composer = new EffectComposer(renderer, target);
  composer.setPixelRatio(1);
  composer.addPass(new RenderPass(scene, camera));
  const postSettings = {
    tDiffuse: null, tAscii: ascii, posterizeGamma: .86, posterizeColors: 48,
    asciiAmount: .66, asciiUvSize: 16, resolution: new THREE.Vector2(innerWidth, innerHeight),
    time: 0, verticalPixelSmudgeAmount: 17, verticalPixelSmudgeStepUp: 10,
    verticalPixelSmudgeStepDown: 31, horisontalPixelSmudgeAmount: 0,
    horisontalPixelSmudgeStepUp: 12, horisontalPixelSmudgeStepDown: 17,
    invertAmount: 0, globalStrength: 1, hsvCorrection: new THREE.Vector3(1, 1, 1),
    scrollAmount: 0, scanlinesAmount: 1, loadProgress: 0, loadVisibility: 1,
  };
  const post = new ShaderPass({
    uniforms: Object.fromEntries(Object.entries(postSettings).map(([key, value]) => [key, { value }])),
    vertexShader: shaders.post.vertex,
    // Apply the 2077 palette after distortion, preserving the original timing
    // and geometry. The HTML overlay keeps its own colors.
    fragmentShader: shaders.post.fragment.replace(
      'uniform float scanlinesAmount;',
      'uniform float scanlinesAmount; uniform float loadProgress; uniform float loadVisibility;'
    ).replace(
      'vec4 texel = mix(',
      `// Unstable packets borrow neighboring scanlines while reconnecting.
      float interference = (1.0 - loadProgress) * step(0.001, loadProgress);
      float signalTick = floor(time * 13.0);
      float badRow = random(vec2(floor(vUv.y * 43.0), signalTick));
      float rowFault = step(0.77, badRow) * interference;
      distortedUv.x += (badRow - 0.5) * 0.38 * rowFault;
      distortedUv.y += (random(vec2(signalTick, floor(vUv.x * 19.0))) - 0.5) * 0.04 * rowFault;
      vec4 texel = mix(`
    ).replace(
      'gl_FragColor.rgb -= scanlines*0.05*scanlinesAmount;',
      `gl_FragColor.rgb -= scanlines*0.05*scanlinesAmount;
      float luminance = clamp(dot(gl_FragColor.rgb, vec3(0.2126, 0.7152, 0.0722)), 0.0, 1.0);
      vec3 midnight = vec3(0.0314, 0.0431, 0.0588);
      vec3 yellow = vec3(0.9882, 0.9333, 0.0392);
      vec3 cyan = vec3(0.0, 0.9412, 1.0);
      vec3 paletteColor = mix(midnight, yellow, pow(luminance, 0.88));
      // Sparse cyan fragments punctuate the yellow/black signal.
      float accentTile = random(floor(vUv * vec2(37.0, 19.0)));
      float cyanMask = step(0.945, accentTile) * smoothstep(0.2, 0.6, luminance);
      gl_FragColor.rgb = mix(paletteColor, cyan * (0.35 + 0.65 * luminance), cyanMask);
      // Signal acquisition is persistent per fragment, with brief packet loss
      // around its first connection. Central fragments are favored, but there
      // is no circular mask or discrete full-frame replacement.
      vec2 signalPosition = (vUv - 0.5) * resolution;
      float radius = length(signalPosition) / length(resolution * 0.5);
      vec2 signalGrid = max(vec2(1.0), floor(resolution / vec2(36.0, 14.0)));
      vec2 signalCell = floor(vUv * signalGrid);
      float fragmentNoise = random(signalCell);
      float arrival = radius * 0.29 + fragmentNoise * 0.61 + 0.025;
      float signalAge = loadProgress - arrival;
      float connected = step(arrival, loadProgress) * step(0.001, loadProgress);
      float tick = floor(time * 13.0);
      float packetNoise = random(signalCell + vec2(tick, tick * 0.73));
      float reliability = mix(0.48, 1.0, smoothstep(0.0, 0.18, signalAge));
      float packetPresent = step(1.0 - reliability, packetNoise);
      float acquired = connected * packetPresent;
      // Subtle individual scanlines precede a fragment's first stable image.
      float fineRow = step(0.9, fract(vUv.y * resolution.y / 3.0));
      float handshake = step(-0.045, signalAge) * (1.0 - step(0.025, signalAge))
        * step(0.75, packetNoise) * fineRow * step(0.001, loadProgress);
      vec3 finalColor = gl_FragColor.rgb;
      vec3 receivingColor = finalColor * acquired + cyan * handshake * 0.24;
      // The loading-specific corruption vanishes completely after lock.
      float settled = step(0.9999, loadProgress);
      float carrier = step(1.0 - loadVisibility, random(signalCell + vec2(17.0, 9.0)))
        * step(0.0001, loadVisibility);
      gl_FragColor.rgb = mix(receivingColor, finalColor, settled) * carrier;`
    ),
  });
  composer.addPass(post);
  function resize() {
    const w = innerWidth, h = innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const ratio = THREE.MathUtils.clamp(w / 2500, 0, .9);
    camera.position.z = 3 - THREE.MathUtils.mapLinear(ratio, .5, 1, 0, 1.2);
    camera.position.y = THREE.MathUtils.mapLinear(ratio, .5, 1, 0, .3);
    camera.lookAt(0, camera.position.y, 0);
    imageGroup.lookAt(camera.position);
    renderer.setSize(w, h);
    composer.setSize(w, h);
    imageMaterial.uniforms.resolution.value.set(w, h);
    post.uniforms.resolution.value.set(w, h);
  }
  resize();
  window.addEventListener('resize', resize);

  let elapsed = 32; // Keep the original glitch signal running beneath the load reveal.
  let loadElapsed = 0;
  const loadCycleDuration = 7.2;
  const ramp = (time, start, end) => THREE.MathUtils.smoothstep(time, start, end);
  function signalProgress(time) {
    if (time < .2) return 0;
    if (time < .55) return .12 * ramp(time, .2, .55);
    if (time < 1.35) return .12 + .58 * ramp(time, .55, 1.35);
    if (time < 1.53) return .70; // The carrier hesitates; connected imagery keeps moving.
    if (time < 1.95) return .70 + .22 * ramp(time, 1.53, 1.95);
    return .92 + .08 * ramp(time, 1.95, 2.1);
  }
  let last = performance.now();
  let replayTime = null;
  replay = () => { replayTime = elapsed; loadElapsed = 0; };
  function render(now) {
    requestAnimationFrame(render);
    const delta = Math.min((now - last) / 1000, .05);
    last = now;
    if (document.hidden) return;
    if (!paused) { elapsed += delta; loadElapsed += delta; }
    // Probe, receive, retry, lock; then leave enough time to see the final scene.
    const loadCycle = loadElapsed % loadCycleDuration;
    const loadProgress = reducedMotion.matches ? 1 : signalProgress(loadCycle);
    post.uniforms.loadProgress.value = loadProgress;
    post.uniforms.loadVisibility.value = reducedMotion.matches ? 1 : 1 - ramp(loadCycle, 7.02, 7.2);
    canvas.dataset.loadProgress = String(Math.round(loadProgress * 100));
    canvas.dataset.loadCycle = String(Math.floor(loadElapsed / loadCycleDuration));
    canvas.dataset.loadPhase = loadCycle < .2 ? 'quiet' : loadCycle < .55 ? 'probing' : loadCycle < 1.95 ? 'receiving' : loadCycle < 2.14 ? 'locking' : loadCycle < 7.02 ? 'settled' : 'signal-loss';
    imageMaterial.uniforms.time.value = elapsed * .87;
    patternMaterial.uniforms.time.value = elapsed * .87;
    post.uniforms.time.value = elapsed;
    // Original recurring glitch: a sharp cut at 2s, then 0.2s / 3 steps decay.
    const cycle = elapsed % 2.25;
    const glitch = !reducedMotion.matches && cycle >= 2 && cycle < 2.25 ? 1 - Math.floor(Math.max(0, cycle - 2.05) / .2 * 3) / 3 : 0;
    const lockPulse = !reducedMotion.matches && loadCycle >= 2.0 && loadCycle < 2.14
      ? 1 - ramp(loadCycle, 2.02, 2.14) : 0;
    post.uniforms.horisontalPixelSmudgeAmount.value = Math.max(Math.max(0, glitch) * 2, lockPulse * 1.15);
    if (replayTime !== null && !paused) {
      const t = elapsed - replayTime;
      const progress = THREE.MathUtils.smoothstep(t, .2, .4);
      post.uniforms.verticalPixelSmudgeAmount.value = 17 * progress;
      post.uniforms.asciiAmount.value = .66 * progress;
      imageMaterial.uniforms.quadOffset.value.x = .71 * progress;
      if (t > 1) replayTime = null;
    }
    composer.render(delta);
  }
  requestAnimationFrame(render);
  message.hidden = false;
  canvas.dataset.renderer = 'webgl';
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    const error = document.querySelector('.render-error');
    error.textContent = 'Graphics context interrupted. Reload the page to reconnect.';
    error.hidden = false;
  });
}
createScene().catch(error => {
  console.error('Scene could not start:', error);
  message.hidden = false;
  const status = document.querySelector('.render-error');
  status.textContent = 'The animated background requires WebGL 2. Check browser hardware acceleration and reload.';
  status.hidden = false;
});
