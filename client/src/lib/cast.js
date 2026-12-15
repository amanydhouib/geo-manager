// Copied from site/src/lib/cast.js (the public website's cast). Keep the two in step.
// The toy cast, built from simple shapes with a glossy "vinyl toy" finish.
// Each builder returns { group, eyes } where group is about 1 unit in radius, so the stage
// scales it to the physics body. Colours here are 3D material colours (three.js cannot read CSS).
import * as THREE from 'three';

const COLORS = {
  lavender: '#a88bfa', pink: '#f7a8d8', butter: '#ffd84d', mint: '#9be7c4', white: '#f7f7f7',
  ink: '#2f2f2f', chocolate: '#502b1a', cheek: '#ff8fb8',
};

// The glossy toy plastic: a coloured material with a clear coat.
function vinyl(color, extra = {}) {
  return new THREE.MeshPhysicalMaterial({ color, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.12, ...extra });
}

// A sphere mesh placed at (x, y, z): heads, eyes, cheeks...
function sphere(r, material, x = 0, y = 0, z = 0, seg = 40) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, seg), material);
  m.position.set(x, y, z);
  return m;
}

// Two eyes with pupils that can look around; returned so the stage can steer them.
function addFace(group, { y = 0.15, spread = 0.26, size = 0.17, z = 0.82, smile = true, cheeks = true }) {
  const eyeWhite = vinyl(COLORS.white, { roughness: 0.2 });
  const pupilMat = vinyl(COLORS.ink, { roughness: 0.15 });
  const eyes = [-1, 1].map((side) => {
    const eye = new THREE.Group();
    eye.position.set(side * spread, y, z);
    eye.add(sphere(size, eyeWhite));
    const pupil = sphere(size * 0.52, pupilMat, 0, 0, size * 0.62, 24);
    eye.add(pupil);
    group.add(eye);
    return { eye, pupil, size };
  });
  if (smile) {
    const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.028, 12, 32, Math.PI), vinyl(COLORS.ink));
    mouth.position.set(0, y - 0.27, z + 0.04);
    mouth.rotation.z = Math.PI;
    group.add(mouth);
  }
  if (cheeks) {
    const cheekMat = new THREE.MeshBasicMaterial({ color: COLORS.cheek, transparent: true, opacity: 0.55 });
    [-1, 1].forEach((side) => {
      const c = new THREE.Mesh(new THREE.CircleGeometry(0.08, 24), cheekMat);
      c.position.set(side * (spread + 0.16), y - 0.18, z - 0.02);
      group.add(c);
    });
  }
  return eyes;
}

// Maestro, the manager: the cast's leader.
function maestro() {
  const group = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.62, 0.55, 12, 40), vinyl(COLORS.lavender));
  group.add(body);
  const eyes = addFace(group, { y: 0.42, z: 0.56, spread: 0.24 });
  const tie = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.42, 4), vinyl(COLORS.chocolate));
  tie.position.set(0, -0.12, 0.6);
  tie.rotation.x = Math.PI;
  group.add(tie);
  const knot = sphere(0.07, vinyl(COLORS.chocolate), 0, 0.1, 0.62, 16);
  group.add(knot);
  const board = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.48, 0.05), vinyl(COLORS.white));
  board.position.set(0.62, -0.25, 0.25);
  board.rotation.z = -0.25;
  group.add(board);
  const clip = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 0.07), vinyl(COLORS.ink));
  clip.position.set(0.66, -0.02, 0.27);
  clip.rotation.z = -0.25;
  group.add(clip);
  return { group, eyes };
}

// Pip, Zuzu and Orbit stand for the AI engines; Bea is the brand.
function pip() {
  const group = new THREE.Group();
  group.add(sphere(0.9, vinyl(COLORS.pink)));
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.45, 12), vinyl(COLORS.ink));
  stick.position.set(0, 1.05, 0);
  group.add(stick);
  group.add(sphere(0.13, vinyl(COLORS.butter), 0, 1.3, 0, 24));
  const eyes = addFace(group, { y: 0.12, z: 0.78 });
  return { group, eyes };
}

function zuzu() {
  const group = new THREE.Group();
  const body = sphere(0.9, vinyl(COLORS.butter));
  body.scale.set(1.05, 0.88, 1);
  group.add(body);
  const hatMat = vinyl(COLORS.ink, { roughness: 0.5 });
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.06, 40), hatMat);
  brim.position.set(0, 0.72, 0);
  brim.rotation.z = 0.12;
  group.add(brim);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.36, 40), hatMat);
  crown.position.set(0.02, 0.92, 0);
  crown.rotation.z = 0.12;
  group.add(crown);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.485, 0.485, 0.08, 40), vinyl(COLORS.lavender));
  band.position.set(0.01, 0.8, 0);
  band.rotation.z = 0.12;
  group.add(band);
  const eyes = addFace(group, { y: 0.08, z: 0.74 });
  return { group, eyes };
}

function orbit() {
  const group = new THREE.Group();
  group.add(sphere(0.82, vinyl(COLORS.mint)));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.06, 16, 64), vinyl(COLORS.lavender));
  ring.rotation.set(1.25, 0.3, 0.2);
  group.add(ring);
  const eyes = addFace(group, { y: 0.1, z: 0.7, size: 0.15 });
  return { group, eyes };
}

function bea() {
  const group = new THREE.Group();
  const body = sphere(0.9, vinyl(COLORS.white));
  body.scale.set(1, 1.08, 1);
  group.add(body);
  const crownMat = vinyl(COLORS.butter, { metalness: 0.2 });
  [-0.32, 0, 0.32].forEach((x, i) => {
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.12, i === 1 ? 0.42 : 0.3, 16), crownMat);
    spike.position.set(x, i === 1 ? 1.12 : 1.04, 0);
    group.add(spike);
  });
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.5, 0.14, 32), crownMat);
  rim.position.set(0, 0.92, 0);
  group.add(rim);
  const eyes = addFace(group, { y: 0.14, z: 0.8 });
  return { group, eyes };
}

// id -> builder and physics shape (radius in "units"; the stage multiplies by its scale).
export const CAST_BUILDERS = {
  maestro: { build: maestro, shape: 'capsule', size: 1.0 },
  pip: { build: pip, shape: 'circle', size: 0.82 },
  zuzu: { build: zuzu, shape: 'circle', size: 0.86 },
  orbit: { build: orbit, shape: 'circle', size: 0.74 },
  bea: { build: bea, shape: 'circle', size: 0.6 },
};

// Soft studio lights so the vinyl shines the same wherever the cast is shown.
export function addCastLights(scene) {
  scene.add(new THREE.HemisphereLight('#ffffff', '#b9a6f5', 1.4));
  const key = new THREE.DirectionalLight('#ffffff', 2.2);
  key.position.set(-300, 500, 800);
  scene.add(key);
  const rim = new THREE.DirectionalLight('#ffe7f4', 1.2);
  rim.position.set(500, -200, 400);
  scene.add(rim);
}
