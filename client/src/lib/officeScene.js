// The 3D office engine. Plain three.js, no React: the Office component creates it inside a
// useEffect and talks to it through the controller this returns.
import * as THREE from 'three';
import { buildOffice } from './officeBuild';
import { drawMemo, drawWhiteboard, drawTv, drawCalendar, drawPosters, drawPegboard, drawBoothScreen, setBoardsAccent } from './officeBoards';
import { STATIONS, INTRO_VIEW } from './officeLayout';

const FLY_MS = 1500;
// Ease-in-out: camera flights start and end slowly.
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

// Creates the renderer, lights, room and camera inside `host`, starts the animation loop and
// returns the controller: flyTo, setBoards, setBoothScreen, setPanelOffset, setInteractive, dispose.
export function createOfficeScene(host, { onFlyChange, palette }) {
  setBoardsAccent(palette.accent);
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = palette.lights.exposure;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.className = 'office-canvas__gl';
  host.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(palette.background);
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);

  scene.add(new THREE.HemisphereLight(palette.lights.sky, palette.lights.ground, palette.lights.hemi));
  const sun = new THREE.DirectionalLight(palette.lights.sun, palette.lights.sunIntensity);
  sun.position.set(-12, 9, -1);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 40 });
  sun.shadow.bias = -0.0005;
  scene.add(sun);
  const lampGlow = new THREE.PointLight(palette.lights.lamp, palette.lights.lampIntensity, 9, 1.6);
  lampGlow.position.set(0, 2.9, 0.3);
  scene.add(lampGlow);

  const { group, boards, spinners } = buildOffice(palette);
  const spin = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 0.012;
  scene.add(group);

  // Camera state: current position/target, the base view the drag is relative to, and a flight.
  const pos = new THREE.Vector3(...INTRO_VIEW.position);
  const target = new THREE.Vector3(...INTRO_VIEW.target);
  let base = { pos: pos.clone(), target: target.clone() };
  let flight = null;
  let look = { yaw: 0, pitch: 0, zoom: 1 };
  let drag = null;
  let interactive = true;
  let offset = { current: 0, goal: 0 };

  // Swaps a board's picture (and frees the old one from GPU memory).
  const set = (mesh, tex) => {
    if (mesh.material.map) mesh.material.map.dispose();
    mesh.material.map = tex;
    mesh.material.needsUpdate = true;
  };
  set(boards.booth, drawBoothScreen({ status: 'idle', text: '' }));

  // Live calls update the booth screen many times a second; redraw at most every 150 ms.
  let boothPending = null;
  let boothDrawnAt = 0;
  function drawBoothIfDue(now) {
    if (!boothPending || now - boothDrawnAt < 150) return;
    set(boards.booth, drawBoothScreen(boothPending));
    boothPending = null;
    boothDrawnAt = now;
  }

  // Redraws every board from the latest data (called when the briefing or tasks change).
  function setBoards({ briefing, actions, sources }) {
    const score = briefing.kpis.find((k) => k.id === 'visibility');
    set(boards.memo, drawMemo(briefing));
    set(boards.whiteboard, drawWhiteboard(actions));
    set(boards.tv, drawTv(briefing.trend, score));
    set(boards.calendar, drawCalendar(actions, briefing.period));
    set(boards.posters, drawPosters(briefing.shareOfVoice));
    if (sources) set(boards.pegboard, drawPegboard(sources, palette.materials));
  }

  // Moves the camera to a station's view (or jumps there with instant).
  function flyTo(view, { instant = false } = {}) {
    const to = { pos: new THREE.Vector3(...view.position), target: new THREE.Vector3(...view.target) };
    look = { yaw: 0, pitch: 0, zoom: 1 };
    if (instant) {
      pos.copy(to.pos);
      target.copy(to.target);
      base = to;
      return;
    }
    flight = { from: { pos: pos.clone(), target: target.clone() }, to, start: performance.now() };
    onFlyChange(true);
  }

  // Drag to look around: orbit a little around the current target, within limits.
  function onPointerDown(e) {
    if (!interactive || flight || e.target !== renderer.domElement) return;
    drag = { x: e.clientX, y: e.clientY, yaw: look.yaw, pitch: look.pitch };
    renderer.domElement.setPointerCapture(e.pointerId);
  }
  function onPointerMove(e) {
    if (!drag) return;
    look.yaw = THREE.MathUtils.clamp(drag.yaw - (e.clientX - drag.x) * 0.004, -0.6, 0.6);
    look.pitch = THREE.MathUtils.clamp(drag.pitch + (e.clientY - drag.y) * 0.003, -0.3, 0.35);
  }
  function onPointerUp() {
    drag = null;
  }
  function onWheel(e) {
    if (!interactive || flight) return;
    e.preventDefault();
    look.zoom = THREE.MathUtils.clamp(look.zoom * (e.deltaY > 0 ? 1.06 : 0.94), 0.75, 1.25);
  }
  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  renderer.domElement.addEventListener('wheel', onWheel, { passive: false });

  // Keeps the picture sharp and undistorted when the window or panel changes size.
  function resize() {
    const w = host.clientWidth;
    const h = host.clientHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();

  // Hotspot buttons live in the host as [data-hotspot="id"]; we pin them to their 3D points.
  const projected = new THREE.Vector3();
  function placeHotspots(w, h) {
    host.querySelectorAll('[data-hotspot]').forEach((el) => {
      const station = STATIONS.find((s) => s.id === el.dataset.hotspot);
      if (!station) return;
      projected.set(...station.hotspot);
      const dist = camera.position.distanceTo(projected);
      projected.project(camera);
      const visible = projected.z < 1 && Math.abs(projected.x) < 1.1 && Math.abs(projected.y) < 1.1;
      const x = ((projected.x + 1) / 2) * w;
      const y = ((1 - projected.y) / 2) * h;
      el.style.transform = `translate(${x}px, ${y}px)`;
      el.style.opacity = visible ? '' : '0';
      const label = el.querySelector('[data-distance]');
      if (label) label.textContent = `${Math.round(dist)} m`;
    });
  }

  const offsetVec = new THREE.Vector3();
  let frame = 0;
  // Runs every frame (~60 times a second): moves the camera, turns the fan, draws, places hotspots.
  function tick(now) {
    frame = requestAnimationFrame(tick);
    if (flight) {
      const t = Math.min(1, (now - flight.start) / FLY_MS);
      const k = ease(t);
      pos.lerpVectors(flight.from.pos, flight.to.pos, k);
      target.lerpVectors(flight.from.target, flight.to.target, k);
      if (t === 1) {
        base = flight.to;
        flight = null;
        onFlyChange(false);
      }
    } else {
      offsetVec.subVectors(base.pos, base.target);
      const sph = new THREE.Spherical().setFromVector3(offsetVec);
      sph.theta += look.yaw;
      sph.phi = THREE.MathUtils.clamp(sph.phi + look.pitch, 0.35, 1.5);
      sph.radius *= look.zoom;
      offsetVec.setFromSpherical(sph);
      pos.lerp(offsetVec.add(base.target), 0.12);
      target.lerp(base.target, 0.12);
    }
    camera.position.copy(pos);
    camera.lookAt(target);

    const w = host.clientWidth;
    const h = host.clientHeight;
    offset.current += (offset.goal - offset.current) * 0.1;
    if (Math.abs(offset.current) > 0.5) camera.setViewOffset(w, h, offset.current, 0, w, h);
    else camera.clearViewOffset();

    spinners.forEach((s) => { s.rotation.y += spin; });
    drawBoothIfDue(now);
    renderer.render(scene, camera);
    placeHotspots(w, h);
  }
  frame = requestAnimationFrame(tick);

  return {
    flyTo,
    setBoards,
    setBoothScreen(state) {
      boothPending = state;
    },
    // Shift the picture left so the focused object stays visible beside the panel.
    setPanelOffset(px) {
      offset.goal = px;
    },
    setInteractive(value) {
      interactive = value;
    },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('wheel', onWheel);
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          // Some meshes carry one material per face (e.g. the flip clock).
          (Array.isArray(obj.material) ? obj.material : [obj.material]).forEach((m) => {
            if (m.map) m.map.dispose();
            m.dispose();
          });
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
