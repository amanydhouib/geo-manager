// The desk scene: renderer, the lamp-on intro, and a camera path driven by scroll progress
// (0..1): hero shot, approach the book, the cover opens, dive in, four page turns.
import * as THREE from 'three';
import { gsap } from 'gsap';
import { buildDesk } from './deskBuild';
import { setBookState, PAGE } from './deskBook';
import { loadDiaryArt } from './diaryArt';

// Timeline maths: clamp to 0..1, a smooth ease, and how far progress p is between a and b.
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t) => t * t * (3 - 2 * t);
const span = (p, a, b) => clamp((p - a) / (b - a));

// Scroll timeline (fractions of the whole story).
// slideStart..1: the camera slides down the desk, the book leaves the frame and the folders section
// (pulled up over the last screen of the track) rises on the same walnut.
export const STORY = { heroEnd: 0.1, approachEnd: 0.28, coverEnd: 0.4, diveEnd: 0.48, turnsEnd: 0.86, slideStart: 0.885 };

const LATIN = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join('') + '’“”→é';

// Waits for the fonts and the diary cut-outs, so canvas pages are never drawn in a fallback font.
export async function loadDeskFonts() {
  if (!document.fonts) { await loadDiaryArt(); return; }
  await Promise.all([
    document.fonts.load('700 76px "Caveat"'),
    document.fonts.load('500 50px "Caveat"'),
    document.fonts.load('600 140px "Inter"'),
    document.fonts.load('500 34px "Inter"'),
    document.fonts.load('400 34px "Inter"'),
    document.fonts.load('76px "Limelight"'),
    document.fonts.load('700 40px "Old Standard TT"'),
    // Google splits this font into many subsets: ask for every Latin character the pages use.
    document.fonts.load('60px "Nanum Pen Script"', LATIN),
    document.fonts.load('32px "Special Elite"', LATIN),
    document.fonts.load('32px "Anton"', LATIN),
  ]).catch(() => {});
  await loadDiaryArt();
}

// The home page's 3D desk: renderer, lamp intro, and the camera path and page turns driven by
// scroll progress. onPage tells React which page is open; onLit fires when the lamp is on.
export function createDeskScene(host, content, { reduced, onPage, onLit }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.02, 30);
  const desk = buildDesk(content);
  scene.add(desk.root);
  const ambient = new THREE.HemisphereLight('#d9d6e4', '#1a1210', 0.05);
  const fill = new THREE.DirectionalLight('#e4e2f0', 0);
  fill.position.set(2.5, 2.2, 2.5);
  scene.add(ambient, fill);

  const steps = content.pages.length;
  const lamp = { power: reduced ? 1 : 0 };
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  let progress = 0;
  let narrow = false;
  let page = -2;
  let frame = 0;
  let disposed = false;

  function applyLamp() {
    desk.lamp.spot.intensity = 9 * lamp.power;
    desk.lamp.bulbMat.emissiveIntensity = 3 * lamp.power;
    ambient.intensity = 0.05 + 0.9 * lamp.power;
    fill.intensity = 0.7 * lamp.power;
  }
  applyLamp();

  // Lamp intro: a few flickers, then steady light; the page reveals the hero card when lit.
  let intro = null;
  if (reduced) onLit();
  else {
    intro = gsap.timeline({ delay: 0.5, onUpdate: applyLamp, onComplete: onLit })
      .to(lamp, { power: 0.5, duration: 0.06 })
      .to(lamp, { power: 0, duration: 0.08 })
      .to(lamp, { power: 0.8, duration: 0.05 }, '+=0.18')
      .to(lamp, { power: 0.1, duration: 0.1 })
      .to(lamp, { power: 1, duration: 0.9, ease: 'power2.out' }, '+=0.12');
  }

  // Camera keyframes, recomputed on resize because the dive height depends on the aspect ratio.
  const c = desk.bookCenter;
  const spineX = c.x - PAGE.w / 2;
  let keys = [];
  function buildKeys(aspect) {
    const fovH = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const focusX = narrow ? c.x : spineX - 0.13;
    const needW = narrow ? PAGE.w * 1.12 : PAGE.w * 3.2;
    const h = Math.max(needW / (fovH * aspect), (PAGE.h * 1.32) / fovH);
    const heroTarget = narrow ? new THREE.Vector3(c.x + 0.05, 0, c.z + 0.05) : new THREE.Vector3(c.x - 0.5, 0.12, c.z - 0.1);
    const heroPos = narrow ? new THREE.Vector3(c.x + 0.6, 2.3, c.z + 3) : new THREE.Vector3(c.x + 0.3, 1.35, c.z + 2.35);
    keys = [
      { p: 0, pos: heroPos, target: heroTarget },
      { p: STORY.heroEnd, pos: heroPos, target: heroTarget },
      { p: STORY.approachEnd, pos: new THREE.Vector3(c.x, 0.95, c.z + 1.0), target: new THREE.Vector3(c.x - 0.05, 0, c.z) },
      { p: STORY.coverEnd, pos: new THREE.Vector3(focusX, h * 1.2, c.z + 0.42), target: new THREE.Vector3(focusX, 0, c.z) },
      { p: STORY.diveEnd, pos: new THREE.Vector3(focusX, h, c.z + 0.1), target: new THREE.Vector3(focusX, 0.03, c.z - 0.01) },
      { p: STORY.slideStart, pos: new THREE.Vector3(focusX, h, c.z + 0.1), target: new THREE.Vector3(focusX, 0.03, c.z - 0.01) },
      { p: 1, pos: new THREE.Vector3(focusX, h * 0.92, c.z + 0.95), target: new THREE.Vector3(focusX, 0, c.z + 0.84) },
    ];
  }

  const camPos = new THREE.Vector3();
  const camTarget = new THREE.Vector3();
  function placeCamera() {
    let i = 0;
    while (i < keys.length - 2 && progress > keys[i + 1].p) i += 1;
    const a = keys[i];
    const b = keys[i + 1];
    const t = ease(span(progress, a.p, b.p));
    camPos.lerpVectors(a.pos, b.pos, t);
    camTarget.lerpVectors(a.target, b.target, t);
    // Pointer parallax, strongest on the wide shot, gone once we read the pages.
    const sway = 1 - span(progress, STORY.heroEnd, STORY.coverEnd);
    camPos.x += pointer.sx * 0.12 * sway;
    camPos.y += pointer.sy * 0.06 * sway;
    camera.position.copy(camPos);
    camera.lookAt(camTarget);
  }

  function updateBook() {
    const cover = ease(span(progress, STORY.approachEnd + 0.01, STORY.coverEnd));
    const t = span(progress, STORY.diveEnd, STORY.turnsEnd) * (steps - 1);
    const turns = desk.book.leaves.map((_, k) => ease(clamp((t - k - 0.2) / 0.6)));
    setBookState(desk.book, cover, turns);
    const next = progress < STORY.coverEnd - 0.02 ? -1 : clamp(Math.round(t), 0, steps - 1);
    if (next !== page) {
      page = next;
      onPage(page);
    }
  }

  function resize() {
    const w = host.clientWidth || 1;
    const h = host.clientHeight || 1;
    narrow = w < 768;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    buildKeys(camera.aspect);
  }
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  resize();

  function tick() {
    if (disposed) return;
    pointer.sx += (pointer.x - pointer.sx) * 0.06;
    pointer.sy += (pointer.y - pointer.sy) * 0.06;
    // Maestro glances toward the pointer.
    desk.maestro.group.rotation.y = 0.35 + pointer.sx * 0.5;
    desk.maestro.eyes.forEach(({ pupil, size }) => pupil.position.set(pointer.sx * size * 0.35, pointer.sy * size * 0.3, size * 0.62));
    placeCamera();
    renderer.render(scene, camera);
    frame = requestAnimationFrame(tick);
  }
  updateBook();
  tick();

  return {
    setScroll(p) {
      progress = clamp(p);
      updateBook();
    },
    setPointer(x, y) {
      pointer.x = x;
      pointer.y = y;
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      if (intro) intro.kill();
      ro.disconnect();
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        mats.forEach((m) => { if (m) { if (m.map) m.map.dispose(); m.dispose(); } });
      });
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
