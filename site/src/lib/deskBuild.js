// The manager's desk, built from shapes: walnut top, an articulated lamp, the process book,
// a lavender desk phone with a coiled cord, a sticky note, pen, mug, the Gazette and Maestro.
// Colours are 3D material colours (three.js cannot read CSS variables).
import * as THREE from 'three';
import { drawWood, drawNote, drawNewspaper } from './deskPages';
import { buildBook, PAGE } from './deskBook';
import { CAST_BUILDERS } from './cast';
import { buildFlipClock, buildPrints } from './deskExtras';

const STEEL = new THREE.MeshStandardMaterial({ color: '#1d1f25', roughness: 0.38, metalness: 0.7 });
const LAVENDER = new THREE.MeshPhysicalMaterial({ color: '#a88bfa', roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1 });
const INK = new THREE.MeshPhysicalMaterial({ color: '#25262c', roughness: 0.35, clearcoat: 0.8 });
export const BOOK_AT = new THREE.Vector3(0.3, 0, 0.12);
const LAMP_HEAD = new THREE.Vector3(0.18, 0.56, -0.24);

// Lets a mesh cast and receive shadows.
function shadowed(mesh) {
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

// A thin cylinder from point a to point b (the lamp's arms).
function rodBetween(a, b, radius, material) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const rod = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, dir.length(), 16), material));
  rod.position.copy(a).addScaledVector(dir, 0.5);
  rod.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return rod;
}

// The desk lamp, aimed at the book; its light is what flickers on in the intro.
function buildLamp(target) {
  const lamp = new THREE.Group();
  const base = new THREE.Vector3(-0.32, 0, -0.5);
  const elbow = new THREE.Vector3(-0.24, 0.5, -0.44);
  lamp.add(shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.115, 0.03, 40), STEEL)).translateX(base.x).translateY(0.015).translateZ(base.z));
  lamp.add(rodBetween(base.clone().setY(0.03), elbow, 0.011, STEEL));
  lamp.add(rodBetween(elbow, LAMP_HEAD, 0.011, STEEL));
  [elbow, base.clone().setY(0.035)].forEach((p) => {
    const joint = new THREE.Mesh(new THREE.SphereGeometry(0.022, 20, 20), STEEL);
    joint.position.copy(p);
    lamp.add(joint);
  });

  // Shade: an open cone pointing at the book, with a bulb that glows when the lamp is on.
  const dir = new THREE.Vector3().subVectors(target, LAMP_HEAD).normalize();
  const shade = shadowed(new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.16, 40, 1, true), new THREE.MeshStandardMaterial({ color: '#1d1f25', roughness: 0.4, metalness: 0.6, side: THREE.DoubleSide })));
  shade.position.copy(LAMP_HEAD).addScaledVector(dir, 0.05);
  shade.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir);
  lamp.add(shade);
  const bulbMat = new THREE.MeshStandardMaterial({ color: '#fff6e0', emissive: '#ffd99a', emissiveIntensity: 0 });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.035, 24, 24), bulbMat);
  bulb.position.copy(LAMP_HEAD).addScaledVector(dir, 0.09);
  lamp.add(bulb);

  const spot = new THREE.SpotLight('#ffd8a8', 0, 5, 0.85, 0.7, 1.1);
  spot.position.copy(bulb.position);
  spot.target.position.copy(target);
  spot.castShadow = true;
  spot.shadow.mapSize.set(2048, 2048);
  spot.shadow.bias = -0.0004;
  spot.shadow.radius = 4;
  lamp.add(spot, spot.target);
  return { group: lamp, spot, bulbMat };
}

// The desk phone.
function buildPhone() {
  const phone = new THREE.Group();
  const body = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.07, 0.21), LAVENDER));
  body.position.y = 0.035;
  phone.add(body);
  const slope = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 0.12), LAVENDER));
  slope.position.set(0, 0.075, -0.035);
  phone.add(slope);
  for (let r = 0; r < 4; r += 1) {
    for (let c = 0; c < 3; c += 1) {
      const key = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.008, 16), INK);
      key.position.set(-0.03 + c * 0.03, 0.073, 0.03 + r * 0.02);
      phone.add(key);
    }
  }
  // Receiver resting on the cradle.
  const receiver = new THREE.Group();
  receiver.add(shadowed(new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.2, 8, 20), LAVENDER)).rotateZ(Math.PI / 2));
  [-1, 1].forEach((side) => {
    const cup = shadowed(new THREE.Mesh(new THREE.SphereGeometry(0.036, 24, 24), LAVENDER));
    cup.scale.set(1, 0.7, 1);
    cup.position.set(side * 0.11, -0.01, 0);
    receiver.add(cup);
  });
  receiver.position.set(0, 0.12, -0.04);
  phone.add(receiver);
  // Coiled cord from the receiver end to the side of the body.
  const pts = [];
  for (let i = 0; i <= 260; i += 1) {
    const t = i / 260;
    const a = t * Math.PI * 2 * 22;
    pts.push(new THREE.Vector3(-0.15 - t * 0.12 + Math.cos(a) * 0.008, 0.1 - Math.sin(t * Math.PI) * 0.06 - t * 0.04 + Math.sin(a) * 0.008, -0.04 + t * 0.1));
  }
  phone.add(shadowed(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 600, 0.0025, 6), INK)));
  return { group: phone, receiver };
}

// The coffee mug.
function buildMug() {
  const mug = new THREE.Group();
  const ceramic = new THREE.MeshPhysicalMaterial({ color: '#f3f3f5', roughness: 0.25, clearcoat: 1 });
  mug.add(shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.046, 0.11, 40, 1, true), ceramic)).translateY(0.055));
  const coffee = new THREE.Mesh(new THREE.CircleGeometry(0.047, 32), new THREE.MeshStandardMaterial({ color: '#2a170e', roughness: 0.2 }));
  coffee.rotation.x = -Math.PI / 2;
  coffee.position.y = 0.09;
  mug.add(coffee);
  mug.add(new THREE.Mesh(new THREE.CircleGeometry(0.046, 32), ceramic).rotateX(-Math.PI / 2).translateZ(0.002));
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.0505, 0.0495, 0.018, 40, 1, true), LAVENDER);
  band.position.y = 0.07;
  mug.add(band);
  const handle = shadowed(new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.008, 12, 24, Math.PI), ceramic));
  handle.rotation.z = -Math.PI / 2;
  handle.position.set(0.05, 0.055, 0);
  mug.add(handle);
  return mug;
}

// A flat sheet lying on the desk (note, newspaper) with a canvas picture on it.
function flat(w, d, map, y = 0.0015) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map, roughness: 0.9 }));
  m.rotation.x = -Math.PI / 2;
  m.position.y = y;
  m.receiveShadow = true;
  m.castShadow = true;
  return m;
}

// Puts the desk together: walnut top, lamp, phone, mug, note, Gazette, Maestro and the book.
export function buildDesk(content) {
  const root = new THREE.Group();

  // Deep enough at the front for the camera to slide down the desk to the folders.
  const top = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.08, 2.6), new THREE.MeshStandardMaterial({ map: drawWood(), roughness: 0.55 }));
  top.position.set(0.3, -0.04, 0.4);
  top.receiveShadow = true;
  root.add(top);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(12, 6), new THREE.MeshStandardMaterial({ color: '#1a1c24', roughness: 1 }));
  wall.position.set(0, 1.5, -1.4);
  wall.receiveShadow = true;
  root.add(wall);

  const book = buildBook(content);
  book.group.position.copy(BOOK_AT);
  root.add(book.group);
  const bookCenter = BOOK_AT.clone().add(new THREE.Vector3(PAGE.w / 2, 0, 0));
  const lamp = buildLamp(BOOK_AT.clone().add(new THREE.Vector3(0.02, 0, 0)));
  root.add(lamp.group);

  const phone = buildPhone();
  phone.group.position.set(0.98, 0, -0.36);
  phone.group.rotation.y = -0.35;
  root.add(phone.group);

  const note = flat(0.17, 0.17, drawNote(content.note));
  note.position.set(0.93, 0.0015, 0.04);
  note.rotation.z = -0.1;
  root.add(note);

  const paper = flat(0.52, 0.364, drawNewspaper(), 0.004);
  paper.position.set(1.12, 0.004, 0.46);
  paper.rotation.z = -0.22;
  root.add(paper);

  const pen = new THREE.Group();
  pen.add(shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.0075, 0.0075, 0.15, 20), LAVENDER)));
  pen.add(new THREE.Mesh(new THREE.ConeGeometry(0.0075, 0.025, 20), INK).translateY(-0.087).rotateZ(Math.PI));
  pen.rotation.set(Math.PI / 2, 0, 0.5);
  pen.position.set(0.8, 0.008, 0.36);
  root.add(pen);

  const mug = buildMug();
  mug.position.set(-0.08, 0, -0.32);
  root.add(mug);

  // Maestro, the manager, standing by the lamp as a small desk figurine.
  const maestro = CAST_BUILDERS.maestro.build();
  maestro.group.scale.setScalar(0.07);
  maestro.group.position.set(0.02, 0.075, -0.5);
  maestro.group.rotation.y = 0.35;
  maestro.group.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  root.add(maestro.group);

  const clock = buildFlipClock();
  clock.position.set(0.66, 0, -0.44);
  clock.rotation.y = -0.25;
  root.add(clock);

  const prints = buildPrints();
  prints.position.set(0.25, 0, -1.385);
  root.add(prints);

  return { root, book, lamp, phone, maestro, bookCenter };
}
