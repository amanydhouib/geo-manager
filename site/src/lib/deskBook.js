// The process book: a leather planner whose cover and leaves turn around the spine (the z axis
// through the book's origin). Each leaf is a bendable strip, so a turning page curls a little.
import * as THREE from 'three';
import { drawCover } from './deskPages';
import { drawStepPage, drawEvidencePage } from './diaryPages';

export const PAGE = { w: 0.42, h: 0.59 };
const COVER = { w: 0.44, h: 0.61 };
const BLOCK_H = 0.028;
const GAP = 0.0016;
const SEGMENTS = 28;

// The paper material for one side of a page.
function pageMaterial(map) {
  return new THREE.MeshStandardMaterial({ map, roughness: 0.92, metalness: 0 });
}

// A strip of width w hinged at x = 0. side = 1 faces up (front), side = -1 faces down (back,
// laid out so its texture reads correctly once the leaf has flipped to the left).
function strip(w, h, side, material) {
  const geo = new THREE.PlaneGeometry(w, h, SEGMENTS, 1);
  if (side > 0) geo.rotateX(-Math.PI / 2);
  else geo.applyMatrix4(new THREE.Matrix4().makeRotationY(Math.PI).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2)));
  geo.translate(w / 2, 0, 0);
  const base = Float32Array.from(geo.attributes.position.array);
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return { mesh, base, side };
}

// Bend a strip: the angle grows from theta at the spine to theta + beta at the free edge.
function bendStrip(s, w, theta, beta, lift) {
  const pos = s.mesh.geometry.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    const u = s.base[i * 3];
    const z = s.base[i * 3 + 2];
    const a = theta + beta * (u / w);
    let x;
    let y;
    if (Math.abs(beta) < 1e-4) {
      x = u * Math.cos(theta);
      y = u * Math.sin(theta);
    } else {
      x = (w / beta) * (Math.sin(a) - Math.sin(theta));
      y = -(w / beta) * (Math.cos(a) - Math.cos(theta));
    }
    const off = 0.0004 * s.side;
    pos.setXYZ(i, x - Math.sin(a) * off, y + lift + Math.cos(a) * off, z);
  }
  pos.needsUpdate = true;
  s.mesh.geometry.computeVertexNormals();
}

// One page (two sides) that can bend as it turns around the spine.
function leaf(w, h, frontMap, backMap, rightY, leftY, bend) {
  const front = strip(w, h, 1, pageMaterial(frontMap));
  const back = strip(w, h, -1, pageMaterial(backMap));
  const group = new THREE.Group();
  group.add(front.mesh, back.mesh);
  const l = { group, front, back, w, rightY, leftY, bend, turn: -1 };
  setLeafTurn(l, 0);
  return l;
}

// turn: 0 = lying on the right, 1 = lying on the left.
export function setLeafTurn(l, turn) {
  if (Math.abs(turn - l.turn) < 1e-5) return;
  l.turn = turn;
  const theta = Math.PI * turn;
  const beta = -l.bend * Math.sin(theta);
  const lift = l.rightY + (l.leftY - l.rightY) * turn;
  bendStrip(l.front, l.w, theta, beta, lift);
  bendStrip(l.back, l.w, theta, beta, lift);
}

// The stacked page edges seen on the side of the closed book.
function edgeTexture() {
  const c = document.createElement('canvas');
  c.width = 8;
  c.height = 64;
  const ctx = c.getContext('2d');
  for (let y = 0; y < 64; y += 2) {
    ctx.fillStyle = y % 4 ? '#e9e9e4' : '#d4d4ce';
    ctx.fillRect(0, y, 8, 2);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// The process book: leather cover and the five leaves, each with its diary page drawn on.
export function buildBook(content) {
  const group = new THREE.Group();
  const leather = new THREE.MeshPhysicalMaterial({ color: '#3d171b', roughness: 0.55, clearcoat: 0.4, clearcoatRoughness: 0.5 });
  const edges = new THREE.MeshStandardMaterial({ map: edgeTexture(), roughness: 1 });
  const paperTop = new THREE.MeshStandardMaterial({ color: '#f1f1ed', roughness: 0.95 });
  const steps = content.pages;
  const n = steps.length;

  // Back cover on the desk, then the page blocks: right (unread) and left (grows as the book opens).
  const backCover = new THREE.Mesh(new THREE.BoxGeometry(COVER.w * 2 + 0.02, 0.006, COVER.h), leather);
  backCover.position.set(0, 0.003, 0);
  backCover.scale.x = 0.5;
  backCover.position.x = COVER.w / 2;
  backCover.receiveShadow = true;
  group.add(backCover);

  function block(x) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(PAGE.w, BLOCK_H, PAGE.h), [edges, edges, paperTop, edges, edges, edges]);
    m.position.set(x, 0.006 + BLOCK_H / 2, 0);
    m.castShadow = true;
    m.receiveShadow = true;
    group.add(m);
    return m;
  }
  block(PAGE.w / 2 + 0.004);
  const leftBlock = block(-PAGE.w / 2 - 0.004);
  leftBlock.scale.y = 0.001;

  const top = 0.006 + BLOCK_H;
  const lastPage = new THREE.Mesh(new THREE.PlaneGeometry(PAGE.w, PAGE.h), pageMaterial(drawEvidencePage(steps[n - 1].evidence)));
  lastPage.rotation.x = -Math.PI / 2;
  lastPage.position.set(PAGE.w / 2 + 0.004, top + 0.0003, 0);
  lastPage.receiveShadow = true;
  group.add(lastPage);

  // Leaves: leaf k shows spread k's right page on its front and spread k+1's left page on its back.
  const leaves = [];
  for (let k = 0; k < n - 1; k += 1) {
    const rightY = top + (n - 1 - k) * GAP;
    const leftY = top + (k + 1) * GAP;
    const l = leaf(PAGE.w, PAGE.h, drawEvidencePage(steps[k].evidence), drawStepPage(steps[k + 1], n), rightY, leftY, 0.75);
    l.group.position.x = 0.004;
    group.add(l.group);
    leaves.push(l);
  }

  // The cover: leather outside, the first step on its inside. Rests on the left block once open.
  const cover = leaf(COVER.w, COVER.h, drawCover(content.bookCover), drawStepPage(steps[0], n), top + n * GAP + 0.002, top + 0.0006, 0.18);
  cover.front.mesh.material = new THREE.MeshPhysicalMaterial({ map: cover.front.mesh.material.map, roughness: 0.6, clearcoat: 0.35 });
  group.add(cover.group);

  const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, COVER.h, 24, 1, false, Math.PI, Math.PI), leather);
  spine.rotation.x = Math.PI / 2;
  spine.position.set(0, 0.02, 0);
  group.add(spine);

  // Elastic band, a planner detail; it slides off as the cover opens.
  const band = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.004, COVER.h + 0.004), new THREE.MeshStandardMaterial({ color: '#a88bfa', roughness: 0.6 }));
  band.position.set(COVER.w - 0.05, top + n * GAP + 0.006, 0);
  group.add(band);

  return { group, cover, leaves, leftBlock, band };
}

// cover: 0..1, turns: one 0..1 value per leaf.
export function setBookState(book, cover, turns) {
  setLeafTurn(book.cover, cover);
  book.band.visible = cover < 0.02;
  book.leftBlock.scale.y = Math.max(0.001, Math.min(1, (cover - 0.55) / 0.45));
  book.leftBlock.visible = cover > 0.55;
  book.leftBlock.position.y = 0.006 + (0.028 * book.leftBlock.scale.y) / 2;
  book.leaves.forEach((l, i) => setLeafTurn(l, turns[i] || 0));
}
