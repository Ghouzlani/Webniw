/* The photo studio: renderer, softbox lighting, pointer turning, and a loop that only runs while visible. */
import {
  WebGLRenderer, Scene, PerspectiveCamera, PMREMGenerator, NeutralToneMapping, SRGBColorSpace, Mesh, MeshBasicMaterial,
  PlaneGeometry, SphereGeometry, BackSide, DoubleSide, Color, DirectionalLight, PCFSoftShadowMap, ShadowMaterial, CanvasTexture, Group, MathUtils
} from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

export const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
export const loadGLB = (url) => loader.loadAsync(url);
export const damp = MathUtils.damp, lerp = MathUtils.lerp, clamp = MathUtils.clamp;

export function hasGL() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2')); } catch { return false; }
}

/* true when the stand-in picture is already on screen: the 3D then takes its place quietly, without its entrance */
export function waited(box) { const i = box.querySelector('.gl__still'); return !!i && i.complete && i.naturalWidth > 0 && +getComputedStyle(i).opacity > .1; }

/* softboxes on a dark cyclorama: this is what gives metal and leather something to reflect */
function softboxes(tone, level, front) {
  const s = new Scene();
  const room = new Mesh(new SphereGeometry(20, 32, 16), new MeshBasicMaterial({ color: new Color(tone).multiplyScalar(.42 * level), side: BackSide })); s.add(room);
  const box = (w, h, x, y, z, k, tint = '#ffffff') => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(tint).multiplyScalar(k * level), side: DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  box(9, 5, -3, 13, 4, 3.4); box(3, 10, -13, 3, 4, 3.6); box(1.6, 12, 13, 3, -1, 3.4); box(5, 1.6, 6, 6, 12, 1.5, '#fff1e2'); box(14, 5, 0, -12, 2, .35);
  box(2, 9, 6, 2, -13, 1.8); box(1.2, 7, -5, 9, -9, 2.2); box(9, 9, -2, 4, 15, front);
  return s;
}

export class Studio {
  constructor(canvas, { fov = 28, tone = '#8b8f98', light = 1, front = .8, shadow = false, dpr = 2, reach = 1 } = {}) {
    this.canvas = canvas;
    const r = this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    r.outputColorSpace = SRGBColorSpace; r.toneMapping = NeutralToneMapping; r.toneMappingExposure = 1.0; this.dpr = dpr;
    if (shadow) { r.shadowMap.enabled = true; r.shadowMap.type = PCFSoftShadowMap; }
    this.scene = new Scene(); this.camera = new PerspectiveCamera(fov, 1, .05, 600);
    const pm = new PMREMGenerator(r); this.scene.environment = pm.fromScene(softboxes(tone, light, front), .02).texture; pm.dispose();
    this.turntable = new Group(); this.scene.add(this.turntable);
    this.ticks = []; this.fits = []; this.visible = false; this.time = 0; this.reach = reach;
    this.size = this.size.bind(this); this.loop = this.loop.bind(this);
    new ResizeObserver(this.size).observe(canvas.parentElement); this.size();
    new IntersectionObserver((es) => {
      const v = es[es.length - 1].isIntersecting; if (v === this.visible) return; this.visible = v;
      if (v) { this.last = performance.now(); requestAnimationFrame(this.loop); }
    }, { rootMargin: '120px' }).observe(canvas);
  }
  size() {
    const p = this.canvas.parentElement, w = Math.max(1, p.clientWidth), h = Math.max(1, p.clientHeight);
    this.w = w; this.h = h; this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, w < 700 ? Math.min(2, this.dpr) : this.dpr)); this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); this.fits.forEach((f) => f(w, h)); this.dirty = true;
  }
  onFit(f) { this.fits.push(f); f(this.w, this.h); }
  onTick(f) { this.ticks.push(f); }
  loop(now) {
    if (!this.visible) return;
    const dt = Math.min(.05, (now - this.last) / 1000 || .016); this.last = now; this.time += dt;
    for (const f of this.ticks) f(dt, this.time);
    this.renderer.render(this.scene, this.camera);
    requestAnimationFrame(this.loop);
  }
  key(x, y, z, k = 2, size = 1) {
    const l = new DirectionalLight('#fffaf4', k); l.position.set(x, y, z); this.scene.add(l);
    if (this.renderer.shadowMap.enabled) {
      l.castShadow = true; l.shadow.mapSize.set(1024, 1024); const c = l.shadow.camera; c.left = c.bottom = -size; c.right = c.top = size; c.near = .1; c.far = 20; l.shadow.radius = 7; l.shadow.bias = -.0004; l.shadow.normalBias = .01;
    }
    return l;
  }
  floor(size, opacity = .2) {
    const m = new Mesh(new PlaneGeometry(size, size), new ShadowMaterial({ opacity, color: '#0d0306' })); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; this.scene.add(m); return m;
  }
}

/* a soft pool of shade under an object, cheaper and softer than a real shadow */
let pool;
export function shade(w, d, opacity = .5, color = '#14050a') {
  if (!pool) {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), k = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (let i = 0; i <= 10; i++) { const t = i / 10; k.addColorStop(t, `rgba(255,255,255,${Math.pow(1 - t, 2.2)})`); } g.fillStyle = k; g.fillRect(0, 0, 128, 128); pool = new CanvasTexture(c);
  }
  const m = new Mesh(new PlaneGeometry(w, d), new MeshBasicMaterial({ map: pool, color, transparent: true, opacity, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = .002; m.renderOrder = -1; return m;
}

/* drag sideways to turn. Vertical swipes still scroll the page. Arrow keys work when the canvas has focus. */
export function turnable(el, { start = 0, drift = .12, min = -Infinity, max = Infinity, tilt = 0 } = {}) {
  const s = { angle: start, goal: start, tilt: 0, tiltGoal: 0, down: false, touched: false, drift: still ? 0 : drift };
  let x = 0, y = 0, v = 0; el.style.touchAction = 'pan-y';
  el.addEventListener('pointerdown', (e) => { if (e.button) return; s.down = true; s.touched = true; x = e.clientX; y = e.clientY; v = 0; el.setPointerCapture(e.pointerId); el.classList.add('is-held'); });
  el.addEventListener('pointermove', (e) => { if (!s.down) return; const dx = e.clientX - x, dy = e.clientY - y; x = e.clientX; y = e.clientY; s.goal = clamp(s.goal + dx * .0085, min, max); v = dx * .0085; if (tilt && e.pointerType === 'mouse') s.tiltGoal = clamp(s.tiltGoal + dy * .004, -tilt, tilt); });
  const up = () => { if (!s.down) return; s.down = false; s.goal = clamp(s.goal + v * 9, min, max); el.classList.remove('is-held'); };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  el.addEventListener('keydown', (e) => { const d = { ArrowLeft: -.35, ArrowRight: .35 }[e.key]; if (d) { e.preventDefault(); s.touched = true; s.goal = clamp(s.goal + d, min, max); } });
  s.update = (dt) => { if (!s.touched && s.drift) s.goal += s.drift * dt; s.angle = damp(s.angle, s.goal, 7, dt); s.tilt = damp(s.tilt, s.tiltGoal, 7, dt); return s.angle; };
  return s;
}
