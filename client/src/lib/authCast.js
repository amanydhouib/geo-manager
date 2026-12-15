// The cast sitting on the top edge of the login / sign-up card: Maestro, Pip, Zuzu, Orbit and Bea,
// the same glossy toys as the public website's footer. Their eyes follow the pointer, and the
// caret while you type; a toy hops when the pointer passes over it (or on a click).
// Plain three.js, no React: AuthCast creates it in a useEffect and calls dispose() on unmount.
import * as THREE from 'three';
import { CAST_BUILDERS, addCastLights } from './cast';

const ORDER = ['maestro', 'pip', 'zuzu', 'orbit', 'bea'];
// A huddle: shoulder to shoulder, overlapping a little, leaning on each other.
// x = centre, lean = tilt in radians (negative leans right), z = who is in front.
const HUDDLE = {
  maestro: { x: -3.15, lean: -0.2, z: 0 },
  pip: { x: -1.6, lean: -0.1, z: 0.6 },
  zuzu: { x: 0, lean: 0, z: 1.2 },
  orbit: { x: 1.5, lean: 0.12, z: 0.6 },
  bea: { x: 2.75, lean: 0.24, z: 0 },
};
const VIEW_W = 10; // world units across the strip (smaller = bigger toys)
const HOP_HEIGHT = 0.8;

// Where the caret is in a text input, in client pixels (measured with the input's own font).
const measure = document.createElement('canvas').getContext('2d');
function caretPoint(input) {
  const r = input.getBoundingClientRect();
  const style = getComputedStyle(input);
  measure.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  const text = input.type === 'password' ? '•'.repeat(input.value.length) : input.value;
  const x = r.left + parseFloat(style.paddingLeft) + measure.measureText(text).width;
  return { x: Math.min(x, r.right - 8), y: r.top + r.height / 2 };
}

// Builds the strip of toys inside `host`. reduced = no hops. Returns { dispose } for AuthCast's cleanup.
export function createAuthCast(host, { reduced }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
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
    holder.position.set(HUDDLE[id].x, 0, HUDDLE[id].z);
    holder.rotation.z = HUDDLE[id].lean;
    holder.userData.id = id;
    scene.add(holder);
    // Sit on the card's edge: the toy's bottom (about one unit below its centre) at y = 0.
    const base = def.size * (id === 'maestro' ? 1.05 : 0.92);
    return { id, holder, group, eyes, base, phase: i * 1.3, hop: -1, size: def.size };
  });

  // The point the eyes look at, in client pixels (starts below the row: looking at the form).
  const target = { x: window.innerWidth / 2, y: window.innerHeight };
  const ndc = new THREE.Vector2();
  const world = new THREE.Vector3();
  const raycaster = new THREE.Raycaster();

  function resize() {
    const w = host.clientWidth || 1;
    const h = host.clientHeight || 1;
    renderer.setSize(w, h, false);
    const width = VIEW_W;
    const height = width / (w / h);
    camera.left = -width / 2;
    camera.right = width / 2;
    camera.bottom = 0;
    camera.top = height;
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  resize();

  function toNdc(clientX, clientY) {
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
    return r;
  }

  function hopAt(clientX, clientY) {
    const r = toNdc(clientX, clientY);
    if (clientY < r.top || clientY > r.bottom || clientX < r.left || clientX > r.right) return;
    raycaster.setFromCamera(ndc, camera);
    const hit = raycaster.intersectObjects(toys.map((t) => t.holder), true)[0];
    if (!hit) return;
    let node = hit.object;
    while (node && !node.userData.id) node = node.parent;
    const toy = node && toys.find((t) => t.holder === node);
    if (toy && toy.hop < 0) toy.hop = 0;
  }

  function onMove(e) {
    target.x = e.clientX;
    target.y = e.clientY;
    hopAt(e.clientX, e.clientY);
  }
  function onClick(e) { hopAt(e.clientX, e.clientY); }
  // While typing, they watch the caret.
  function onType(e) {
    const el = e.target;
    if (el instanceof HTMLInputElement && el.type !== 'checkbox') Object.assign(target, caretPoint(el));
  }
  window.addEventListener('pointermove', onMove);
  window.addEventListener('click', onClick);
  document.addEventListener('input', onType);
  document.addEventListener('focusin', onType);

  let frame = 0;
  let running = false;
  const clock = new THREE.Clock();

  function tick() {
    if (!running) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    toNdc(target.x, target.y);
    world.set(ndc.x, ndc.y, 0).unproject(camera);
    toys.forEach((toy) => {
      let y = toy.base + (reduced ? 0 : Math.sin(t * 1.6 + toy.phase) * 0.04);
      let sx = 1;
      let sy = 1;
      if (toy.hop >= 0) {
        toy.hop += dt / 0.62;
        const k = Math.min(toy.hop, 1);
        y += Math.sin(Math.PI * k) * HOP_HEIGHT;
        const squash = Math.sin(Math.PI * 2 * k) * 0.08;
        sx = 1 + squash;
        sy = 1 - squash;
        if (toy.hop >= 1) toy.hop = -1;
      }
      toy.holder.position.y = y;
      toy.holder.scale.set(toy.size * sx, toy.size * sy, toy.size);
      // Eyes follow the target; the body turns a little toward it.
      const dx = world.x - toy.holder.position.x;
      const dy = world.y - toy.holder.position.y;
      const len = Math.hypot(dx, dy) || 1;
      toy.group.rotation.y = THREE.MathUtils.clamp(dx * 0.05, -0.4, 0.4);
      toy.eyes.forEach(({ pupil, size }) => {
        pupil.position.set((dx / len) * size * 0.32, (dy / len) * size * 0.28, size * 0.62);
      });
    });
    renderer.render(scene, camera);
    frame = requestAnimationFrame(tick);
  }

  // Render only while the card is on screen.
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
    // Everyone hops at once (a small welcome, staggered left to right).
    cheer() {
      toys.forEach((toy, i) => setTimeout(() => { if (toy.hop < 0) toy.hop = 0; }, i * 90));
    },
    dispose() {
      running = false;
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('click', onClick);
      document.removeEventListener('input', onType);
      document.removeEventListener('focusin', onType);
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        mats.forEach((m) => m && m.dispose());
      });
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
