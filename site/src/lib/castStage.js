// The hero's physics stage: matter.js moves the bodies, three.js draws the toys on top.
// Pixels are the unit in both worlds; three's y axis is flipped to match the page.
// The cast lands on the headline's words (static bodies read from the DOM), can be grabbed and
// thrown, jumps when clicked, and squashes on impact. Double-click the hero to flip gravity.
import * as THREE from 'three';
import Matter from 'matter-js';
import { CAST_BUILDERS, addCastLights } from './cast';

const { Engine, Bodies, Body, Composite, Constraint, Query, Events } = Matter;

// Builds the stage inside the hero. Returns { dispose } for the component's cleanup.
export function createCastStage(host, { canvasHost, obstacleSelector, castIds, reduced }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.className = 'cast-stage__canvas';
  canvasHost.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  addCastLights(scene);
  const camera = new THREE.OrthographicCamera(0, 1, 0, -1, -3000, 3000);

  const engine = Engine.create({ gravity: { x: 0, y: 1.1 } });
  let width = 1;
  let height = 1;
  let scale = 1;
  let statics = [];

  const actors = castIds.map((id, i) => {
    const def = CAST_BUILDERS[id];
    const { group, eyes } = def.build();
    scene.add(group);
    return { id, def, group, eyes, index: i, body: null, radius: 0, squash: 0, blinkAt: performance.now() + 1500 + i * 700 };
  });

  function bodyFor(actor, x, y) {
    const r = 96 * scale * actor.def.size;
    actor.radius = r;
    const opts = { restitution: 0.42, friction: 0.35, frictionAir: 0.012, density: 0.0018, label: actor.id };
    return actor.def.shape === 'capsule'
      ? Bodies.rectangle(x, y, r * 1.24, r * 1.79, { ...opts, chamfer: { radius: r * 0.6 } })
      : Bodies.circle(x, y, r * 0.9, opts);
  }

  function layout() {
    width = host.clientWidth;
    height = host.clientHeight;
    // Phones get smaller toys; the headline wraps there, so they land below it instead of on it.
    const narrow = width < 768;
    scale = narrow ? 0.38 : Math.max(0.55, Math.min(1, width / 1440));
    renderer.setSize(width, height);
    camera.right = width;
    camera.bottom = -height;
    camera.updateProjectionMatrix();

    Composite.remove(engine.world, statics);
    const hostRect = host.getBoundingClientRect();
    const wall = { isStatic: true, friction: 0.4 };
    statics = [
      Bodies.rectangle(width / 2, height + 60, width * 2, 120, wall),
      Bodies.rectangle(-60, height / 2, 120, height * 4, wall),
      Bodies.rectangle(width + 60, height / 2, 120, height * 4, wall),
      Bodies.rectangle(width / 2, -height * 1.6, width * 2, 120, wall),
    ];
    host.querySelectorAll(obstacleSelector).forEach((el) => {
      if (narrow && el.dataset.obstacle === 'wide') return;
      const r = el.getBoundingClientRect();
      const inset = Number(el.dataset.inset || 0) * r.height;
      if (r.width < 4) return;
      statics.push(Bodies.rectangle(r.left - hostRect.left + r.width / 2, r.top - hostRect.top + inset + (r.height - inset) / 2, r.width, r.height - inset, wall));
    });
    Composite.add(engine.world, statics);

    actors.forEach((a) => {
      const keep = a.body ? { x: Math.min(a.body.position.x, width - 40), y: a.body.position.y, angle: a.body.angle } : null;
      if (a.body) Composite.remove(engine.world, a.body);
      const startX = width * [0.1, 0.36, 0.62, 0.8, 0.93][a.index % 5];
      const startY = reduced ? height - 140 * scale : -160 - a.index * 170;
      a.body = bodyFor(a, keep ? keep.x : startX, keep ? keep.y : startY);
      if (keep) Body.setAngle(a.body, keep.angle);
      Composite.add(engine.world, a.body);
    });
  }

  Events.on(engine, 'collisionStart', (e) => {
    e.pairs.forEach(({ bodyA, bodyB }) => {
      const speed = Math.abs(bodyA.velocity.y - bodyB.velocity.y) + Math.abs(bodyA.velocity.x - bodyB.velocity.x);
      actors.forEach((a) => {
        if (a.body === bodyA || a.body === bodyB) a.squash = Math.max(a.squash, Math.min(0.28, speed * 0.025));
      });
    });
  });

  // Grab, throw, click-to-jump. Links and buttons keep working under the stage.
  const pointer = { x: -9999, y: -9999 };
  let drag = null;
  function local(e) {
    const r = host.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }
  function hit(p) {
    const found = Query.point(actors.map((a) => a.body), p);
    return found[0] || null;
  }
  function onDown(e) {
    if (e.target.closest('a, button')) return;
    const p = local(e);
    const body = hit(p);
    if (!body) return;
    const offset = { x: p.x - body.position.x, y: p.y - body.position.y };
    const c = Constraint.create({ pointA: p, bodyB: body, pointB: offset, stiffness: 0.18, damping: 0.08, length: 0 });
    Composite.add(engine.world, c);
    drag = { c, body, start: p, moved: false };
    host.setPointerCapture(e.pointerId);
    host.classList.add('is-grabbing');
  }
  function onMove(e) {
    const p = local(e);
    pointer.x = p.x;
    pointer.y = p.y;
    if (drag) {
      drag.c.pointA = p;
      if (Math.hypot(p.x - drag.start.x, p.y - drag.start.y) > 6) drag.moved = true;
    } else {
      host.classList.toggle('is-over-toy', Boolean(hit(p)));
    }
  }
  function onUp() {
    if (!drag) return;
    Composite.remove(engine.world, drag.c);
    if (!drag.moved) Body.setVelocity(drag.body, { x: (Math.random() - 0.5) * 6, y: -16 * Math.sqrt(scale) });
    drag = null;
    host.classList.remove('is-grabbing');
  }
  let flipTimer = 0;
  function onDouble(e) {
    if (reduced || e.target.closest('a, button') || hit(local(e))) return;
    engine.gravity.y = -0.9;
    clearTimeout(flipTimer);
    flipTimer = setTimeout(() => { engine.gravity.y = 1.1; }, 1300);
  }
  host.addEventListener('pointerdown', onDown);
  host.addEventListener('pointermove', onMove);
  host.addEventListener('pointerup', onUp);
  host.addEventListener('pointercancel', onUp);
  host.addEventListener('dblclick', onDouble);

  const observer = new ResizeObserver(layout);
  observer.observe(host);
  layout();
  // Fonts change the headline's size; measure the words again once they are in.
  document.fonts.ready.then(layout);

  let visible = true;
  const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
  io.observe(host);

  let frame = 0;
  let last = performance.now();
  function tick(now) {
    frame = requestAnimationFrame(tick);
    if (!visible) { last = now; return; }
    Engine.update(engine, Math.min(32, now - last));
    last = now;
    actors.forEach((a) => {
      const { body, group, radius } = a;
      a.squash *= 0.86;
      const s = a.squash;
      group.position.set(body.position.x, -body.position.y, 0);
      group.rotation.z = -body.angle;
      group.scale.set(radius * (1 + s * 0.7), radius * (1 - s), radius);
      // Pupils follow the pointer; blink now and then.
      const dx = pointer.x - body.position.x;
      const dy = pointer.y - body.position.y;
      const len = Math.hypot(dx, dy) || 1;
      const blinking = now > a.blinkAt && now < a.blinkAt + 140;
      if (now > a.blinkAt + 140) a.blinkAt = now + 2200 + Math.random() * 3200;
      a.eyes.forEach(({ eye, pupil, size }) => {
        const k = size * 0.32;
        const c = Math.cos(body.angle);
        const sn = Math.sin(body.angle);
        const lx = (dx / len) * c + (dy / len) * sn;
        const ly = -(dx / len) * sn + (dy / len) * c;
        pupil.position.x = lx * k;
        pupil.position.y = -ly * k;
        eye.scale.y = blinking ? 0.12 : 1;
      });
    });
    renderer.render(scene, camera);
  }
  frame = requestAnimationFrame(tick);

  return {
    dispose() {
      cancelAnimationFrame(frame);
      clearTimeout(flipTimer);
      observer.disconnect();
      io.disconnect();
      host.removeEventListener('pointerdown', onDown);
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerup', onUp);
      host.removeEventListener('pointercancel', onUp);
      host.removeEventListener('dblclick', onDouble);
      Events.off(engine);
      Engine.clear(engine);
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) o.material.dispose();
      });
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
