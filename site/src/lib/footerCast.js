// The cast standing along the footer's bottom edge: Maestro, Pip, Zuzu, Orbit and Bea as the
// same glossy toys as the rest of the site. They bob, watch the pointer and hop when touched.
// Renders only while the footer is on screen.
import * as THREE from 'three';
import { CAST_BUILDERS, addCastLights } from './cast';

const ORDER = ['maestro', 'pip', 'zuzu', 'orbit', 'bea'];
const SPACING = 2.7;
const ROW_W = SPACING * (ORDER.length - 1) + 2.6;

// The five toys standing in the footer: they bob, watch the pointer and hop when touched.
// Returns { dispose }.
export function createFooterCast(host, { reduced }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  addCastLights(scene);
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 50);
  camera.position.set(0, 0, 10);

  const toys = ORDER.map((id, i) => {
    const def = CAST_BUILDERS[id];
    const { group, eyes } = def.build();
    const holder = new THREE.Group();
    holder.add(group);
    holder.scale.setScalar(def.size);
    holder.position.x = (i - (ORDER.length - 1) / 2) * SPACING;
    holder.userData.id = id;
    scene.add(holder);
    return { id, holder, group, eyes, phase: i * 1.3, hop: -1, baseScale: def.size };
  });

  const pointer = new THREE.Vector2(0, 0.5);
  const pointerWorld = new THREE.Vector3();
  const raycaster = new THREE.Raycaster();

  function resize() {
    const w = host.clientWidth || 1;
    const h = host.clientHeight || 1;
    renderer.setSize(w, h, false);
    const aspect = w / h;
    const height = Math.max(2.5, (ROW_W * 1.08) / aspect);
    const bottom = -0.55;
    camera.left = (-height * aspect) / 2;
    camera.right = (height * aspect) / 2;
    camera.top = bottom + height;
    camera.bottom = bottom;
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  resize();

  function hopAt(clientX, clientY) {
    const r = renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const hit = raycaster.intersectObjects(toys.map((t) => t.holder), true)[0];
    if (!hit) return;
    let node = hit.object;
    while (node && !node.userData.id) node = node.parent;
    const toy = node && toys.find((t) => t.holder === node);
    if (toy && toy.hop < 0) toy.hop = 0;
  }

  function onMove(e) {
    const r = renderer.domElement.getBoundingClientRect();
    pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    if (e.clientY >= r.top && e.clientY <= r.bottom) hopAt(e.clientX, e.clientY);
  }
  function onClick(e) { hopAt(e.clientX, e.clientY); }
  window.addEventListener('pointermove', onMove);
  renderer.domElement.addEventListener('click', onClick);

  let frame = 0;
  let running = false;
  const clock = new THREE.Clock();

  function tick() {
    if (!running) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    pointerWorld.set(pointer.x, pointer.y, 0).unproject(camera);
    toys.forEach((toy) => {
      let y = reduced ? 0 : Math.sin(t * 1.6 + toy.phase) * 0.06;
      let sx = 1;
      let sy = 1;
      if (toy.hop >= 0) {
        toy.hop += dt / 0.62;
        const k = Math.min(toy.hop, 1);
        y += Math.sin(Math.PI * k) * 0.9;
        const squash = Math.sin(Math.PI * 2 * k) * 0.08;
        sx = 1 + squash;
        sy = 1 - squash;
        if (toy.hop >= 1) toy.hop = -1;
      }
      toy.holder.position.y = y;
      toy.holder.scale.set(toy.baseScale * sx, toy.baseScale * sy, toy.baseScale);
      // Eyes follow the pointer; the body turns a little toward it.
      const dx = pointerWorld.x - toy.holder.position.x;
      const dy = pointerWorld.y - toy.holder.position.y;
      const len = Math.hypot(dx, dy) || 1;
      toy.group.rotation.y = THREE.MathUtils.clamp(dx * 0.05, -0.4, 0.4);
      toy.eyes.forEach(({ pupil, size }) => {
        pupil.position.set((dx / len) * size * 0.32, (dy / len) * size * 0.28, size * 0.62);
      });
    });
    renderer.render(scene, camera);
    frame = requestAnimationFrame(tick);
  }

  const io = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && !running) {
      running = true;
      clock.getDelta();
      tick();
    } else if (!entry.isIntersecting) {
      running = false;
      cancelAnimationFrame(frame);
    }
  });
  io.observe(host);

  return {
    dispose() {
      running = false;
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener('pointermove', onMove);
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) o.material.dispose();
      });
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
