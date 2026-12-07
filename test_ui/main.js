import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import shaders from './assets/shaders.json';
import { makeSignalField, makeMessageFragments } from './signal-field.js';

// Scene shaders, geometry, textures and the Full glitch preset were inspected
// on the public reference. The standalone orchestration replaces its app runtime.
const asset = name => new URL(`./assets/${name}`, import.meta.url).href;
const canvas = document.querySelector('#scene');
const message = document.querySelector('.message');
const reopen = document.querySelector('.reopen');
const motion = document.querySelector('.motion');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let paused = reducedMotion.matches;
let studioPaused = false;
document.addEventListener("uistudio:playback", event => {studioPaused=event.detail.paused});
let replay;
let messageDismissed = false;

function showMessage() {
  messageDismissed = false;
  message.hidden = true;
  reopen.hidden = true;
  if (replay) replay();
  else if (reducedMotion.matches || !document.querySelector('.render-error').hidden) message.hidden = false;
}
function hideMessage() {
  messageDismissed = true;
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
    scrollAmount: 0, scanlinesAmount: 1, signalStrength: 0, signalField: null,
  };
  const post = new ShaderPass({
    uniforms: Object.fromEntries(Object.entries(postSettings).map(([key, value]) => [key, { value }])),
    vertexShader: shaders.post.vertex.replaceAll('vUv', 'screenUv'),
    fragmentShader: shaders.post.fragment.replace('varying vec2 vUv;', `
      varying vec2 screenUv;
      uniform float signalStrength;
      uniform sampler2D signalField;
    `).replace('void main() {', `void main() {
      if (signalStrength <= 0.0) {
        gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
        return;
      }
      vec2 vUv = screenUv;
      float exposure = 1.0;

      if (signalStrength < 1.0) {
        vec3 region = texture2D(signalField, screenUv).rgb;
        float age = signalStrength - region.r;
        exposure = smoothstep(0.0, 0.018, age);
        if (exposure == 0.0) {
          gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
          return;
        }
        float loose = 1.0 - smoothstep(0.012, 0.17, age);
        float beat = fract(time * (1.5 + region.b * 1.7) + region.g);
        float kick = step(0.73, beat) * (1.0 - smoothstep(0.83, 1.0, beat));
        float slip = (region.g - 0.5) * min(82.0, resolution.x * 0.08);
        vUv.x += floor(slip * loose * (0.68 - 1.25 * kick) + 0.5) / resolution.x;
      }`).replace(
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
      gl_FragColor.rgb *= exposure;`
    ),
  });
  composer.addPass(post);
  let drawFragments;
  let messageBounds;
  const fragmentClip = document.querySelector('#message-fragments');
  let round = 0;
  function resetField() {
    const field = makeSignalField(innerWidth / innerHeight);
    canvas.dataset.blockCount = field.blockCount;
    const texture = new THREE.DataTexture(field.data, field.width, field.height);
    texture.needsUpdate = true;
    post.uniforms.signalField.value?.dispose();
    post.uniforms.signalField.value = texture;
    drawFragments = makeMessageFragments(fragmentClip, field);
    messageBounds = null;
  }
  function resize() {
    const w = innerWidth, h = innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const ratio = THREE.MathUtils.clamp(w / 2500, 0, .9);
    camera.position.z = 3 - THREE.MathUtils.mapLinear(ratio, .5, 1, 0, 1.2);
    camera.position.y = THREE.MathUtils.mapLinear(ratio, .5, 1, 0, .3);
    camera.lookAt(0, camera.position.y, 0);
    imageGroup.lookAt(camera.position);
    resetField();
    renderer.setSize(w, h);
    composer.setSize(w, h);
    imageMaterial.uniforms.resolution.value.set(w, h);
    post.uniforms.resolution.value.set(w, h);
  }
  resize();
  window.addEventListener('resize', resize);

  let elapsed = 32;
  let loadElapsed = 0;
  const loop = new URLSearchParams(location.search).get('loop') !== '0';
  const lockAt = 3;
  const releaseAt = lockAt + 4.3;
  const loopDuration = releaseAt + .32;
  const ramp = THREE.MathUtils.smoothstep;
  const scatterBeats = [
    [.10, .38, .12], [.46, .94, .42], [1.05, 1.56, .72],
    [1.65, 1.93, .81], [2.02, 2.54, .96], [2.65, lockAt, 1],
  ];
  function strengthAt(t) {
    if (loop && t >= releaseAt) return 1 - ramp(t, releaseAt, loopDuration);
    let previous = 0;
    for (const [start, end, target] of scatterBeats) {
      if (t <= end) return previous + (target - previous) * ramp(t, start, end);
      previous = target;
    }
    return 1;
  }
  let last = performance.now();
  document.addEventListener('visibilitychange', () => { last = performance.now(); });
  replay = () => {
    loadElapsed = paused ? lockAt : 0;
    round = 0;
    resetField();
    last = performance.now();
  };
  function render(now) {
    requestAnimationFrame(render);
    const frameSeconds = Math.max(0, (now - last) / 1000);
    const delta = Math.min(frameSeconds, .05);
    last = now;
    if (document.hidden || studioPaused) return;
    if (!paused) {
      elapsed += delta;
      loadElapsed += frameSeconds;
    }
    const cycleIndex = loop ? Math.floor(loadElapsed / loopDuration) : 0;
    if (cycleIndex !== round) {
      round = cycleIndex;
      resetField();
    }
    const cycleTime = loop ? loadElapsed % loopDuration : loadElapsed;
    const strength = reducedMotion.matches ? 1 : strengthAt(cycleTime);
    const settled = strength >= 1;
    const phase = settled ? 'settled' : strength <= 0 ? 'quiet' : 'forming';
    post.uniforms.signalStrength.value = strength;
    document.body.dataset.signal = phase;
    canvas.dataset.loadPhase = phase;
    const interfaceLevel = ramp(strength, .46, .87);
    document.body.style.setProperty('--interface-level', interfaceLevel);
    document.body.toggleAttribute('data-controls-hidden', interfaceLevel === 0);
    const shouldShowMessage = !messageDismissed && strength > .21;
    if (message.hidden === shouldShowMessage) {
      message.hidden = !shouldShowMessage;
      messageBounds = null;
    }
    message.inert = !settled;
    if (shouldShowMessage && !settled) {
      messageBounds ??= message.getBoundingClientRect();
      drawFragments(strength, messageBounds);
    }
    imageMaterial.uniforms.time.value = elapsed * .87;
    patternMaterial.uniforms.time.value = elapsed * .87;
    post.uniforms.time.value = elapsed;
    // Original recurring glitch: a sharp cut at 2s, then 0.2s / 3 steps decay.
    const cycle = elapsed % 2.25;
    const glitch = !reducedMotion.matches && cycle >= 2 && cycle < 2.25 ? 1 - Math.floor(Math.max(0, cycle - 2.05) / .2 * 3) / 3 : 0;
    post.uniforms.horisontalPixelSmudgeAmount.value = settled ? Math.max(0, glitch) * 2 : 0;
    composer.render(delta);
  }
  requestAnimationFrame(render);
  message.hidden = !reducedMotion.matches;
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
  document.body.dataset.signal = 'settled';
  document.body.removeAttribute('data-controls-hidden');
  message.inert = false;
  message.hidden = false;
  const status = document.querySelector('.render-error');
  status.textContent = 'The animated background requires WebGL 2. Check browser hardware acceleration and reload.';
  status.hidden = false;
});
