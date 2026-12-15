// Mid-century and Bauhaus pieces for the office, after the client's licensed mood boards:
// tubular chrome chairs, a walnut-and-leather lounge chair, a tufted leather sofa, mushroom and
// arc lamps, a flip clock, a wire magazine rack, an acrylic shelf, chrome cubes, a ceiling fan and
// a gallery wall. Built from shapes like the rest of the room. Design classics keep their own
// materials in every palette; only the lamp lacquer and the rug follow the palette (C.mushroom, C.rug).
import * as THREE from 'three';

// The design classics' own materials, the same in every palette.
const CHROME = () => new THREE.MeshStandardMaterial({ color: '#e3e5ea', roughness: 0.14, metalness: 1 });
const WALNUT = () => new THREE.MeshPhysicalMaterial({ color: '#6e4024', roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.3 });
const LEATHER = (color = '#19191c') => new THREE.MeshPhysicalMaterial({ color, roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.35, sheen: 0.4 });
const LACQUER = (color) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08 });

// Lets a mesh cast and receive shadows.
function shadow(m) {
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

// A mesh placed at (x, y, z), with shadows.
function mesh(geo, material, x = 0, y = 0, z = 0) {
  const m = shadow(new THREE.Mesh(geo, material));
  m.position.set(x, y, z);
  return m;
}

// A bent chrome tube through points (corners rounded by the curve).
function tube(points, radius, material) {
  const curve = new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new THREE.Vector3(x, y, z)), false, 'catmullrom', 0.05);
  return shadow(new THREE.Mesh(new THREE.TubeGeometry(curve, points.length * 16, radius, 10, false), material));
}

// A repeating texture drawn with the 2D canvas API.
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

// Cantilever chair: one chrome tube per side, a brown leather seat and a cane back. Faces +z.
export function cantileverChair() {
  const g = new THREE.Group();
  const chrome = CHROME();
  [-0.22, 0.22].forEach((x) => {
    g.add(tube([[x, 0.92, -0.2], [x, 0.5, -0.21], [x, 0.47, -0.16], [x, 0.47, 0.2], [x, 0.43, 0.25], [x, 0.05, 0.27], [x, 0.02, 0.22], [x, 0.02, -0.22]], 0.014, chrome));
  });
  g.add(tube([[-0.22, 0.02, -0.22], [0.22, 0.02, -0.22]], 0.012, chrome));
  g.add(mesh(new THREE.BoxGeometry(0.46, 0.07, 0.44), LEATHER('#6b3b23'), 0, 0.5, 0.02));
  const cane = canvasTex(128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#c8a26d';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(90, 60, 30, 0.55)';
    ctx.lineWidth = 2;
    for (let i = -h; i < w; i += 10) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + h, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(i + h, 0); ctx.lineTo(i, h); ctx.stroke();
    }
  });
  const back = mesh(new THREE.BoxGeometry(0.42, 0.3, 0.025), new THREE.MeshStandardMaterial({ map: cane, roughness: 0.8 }), 0, 0.76, -0.2);
  back.rotation.x = -0.08;
  g.add(back);
  return g;
}

// Lounge chair and ottoman: moulded walnut shells, black leather cushions, a five-star base.
export function loungeChair() {
  const g = new THREE.Group();
  const walnut = WALNUT();
  const leather = LEATHER();
  const chrome = CHROME();
  const seat = new THREE.Group();
  seat.add(mesh(new THREE.BoxGeometry(0.78, 0.08, 0.72), walnut, 0, 0.38, 0));
  seat.add(mesh(new THREE.BoxGeometry(0.72, 0.13, 0.66), leather, 0, 0.48, 0.02));
  const back = new THREE.Group();
  back.add(mesh(new THREE.BoxGeometry(0.78, 0.66, 0.07), walnut, 0, 0.33, 0));
  back.add(mesh(new THREE.BoxGeometry(0.72, 0.3, 0.12), leather, 0, 0.18, 0.07));
  back.add(mesh(new THREE.BoxGeometry(0.72, 0.3, 0.12), leather, 0, 0.5, 0.07));
  back.position.set(0, 0.42, -0.36);
  back.rotation.x = -0.42;
  seat.add(back);
  [-1, 1].forEach((side) => {
    seat.add(mesh(new THREE.BoxGeometry(0.06, 0.06, 0.5), walnut, side * 0.42, 0.68, -0.05));
    seat.add(mesh(new THREE.BoxGeometry(0.1, 0.07, 0.52), leather, side * 0.42, 0.73, -0.05));
  });
  seat.rotation.x = -0.12;
  g.add(seat);
  g.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.3, 12), chrome, 0, 0.2, 0));
  for (let i = 0; i < 5; i += 1) {
    const leg = mesh(new THREE.BoxGeometry(0.04, 0.03, 0.36), new THREE.MeshStandardMaterial({ color: '#141416', roughness: 0.4, metalness: 0.5 }), 0, 0.04, 0);
    leg.rotation.y = (i / 5) * Math.PI * 2;
    leg.translateZ(0.17);
    g.add(leg);
  }
  const ottoman = new THREE.Group();
  ottoman.add(mesh(new THREE.BoxGeometry(0.62, 0.06, 0.5), walnut, 0, 0.3, 0));
  ottoman.add(mesh(new THREE.BoxGeometry(0.58, 0.12, 0.46), leather, 0, 0.39, 0));
  ottoman.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.24, 12), chrome, 0, 0.15, 0));
  ottoman.position.set(0, 0, 0.85);
  g.add(ottoman);
  return g;
}

// The tartan on the sofa cushions.
function plaid(base, line) {
  return canvasTex(128, 128, (ctx, w, h) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = line;
    ctx.globalAlpha = 0.45;
    [16, 64, 104].forEach((p) => { ctx.fillRect(p, 0, 10, h); ctx.fillRect(0, p, w, 10); });
    ctx.globalAlpha = 0.25;
    [36, 84].forEach((p) => { ctx.fillRect(p, 0, 3, h); ctx.fillRect(0, p, w, 3); });
  });
}

// Black tufted leather sofa with plaid cushions, on chrome legs. Back against -x, faces +x.
export function leatherSofa(length = 2.6) {
  const g = new THREE.Group();
  const leather = LEATHER('#151517');
  const chrome = CHROME();
  g.add(mesh(new THREE.BoxGeometry(0.95, 0.22, length), leather, 0, 0.26, 0));
  const n = 3;
  for (let i = 0; i < n; i += 1) {
    const z = -length / 2 + (length / n) * (i + 0.5);
    g.add(mesh(new THREE.BoxGeometry(0.78, 0.16, length / n - 0.04), leather, 0.06, 0.45, z));
    const back = mesh(new THREE.BoxGeometry(0.2, 0.46, length / n - 0.04), leather, -0.36, 0.68, z);
    back.rotation.z = 0.12;
    g.add(back);
  }
  [-1, 1].forEach((side) => g.add(mesh(new THREE.BoxGeometry(0.95, 0.42, 0.18), leather, 0, 0.5, side * (length / 2 + 0.05))));
  [[-0.4, -1], [0.4, -1], [-0.4, 1], [0.4, 1]].forEach(([x, s]) => g.add(mesh(new THREE.CylinderGeometry(0.025, 0.02, 0.15, 10), chrome, x, 0.075, s * (length / 2 - 0.05))));
  [['#b3262c', '#1d1d1f', -0.75], ['#7a7a7e', '#1d1d1f', 0], ['#e9b92f', '#1d1d1f', 0.75]].forEach(([base, line, z]) => {
    const cushion = mesh(new THREE.BoxGeometry(0.12, 0.36, 0.42), new THREE.MeshStandardMaterial({ map: plaid(base, line), roughness: 0.9 }), -0.2, 0.7, z * (length / 2.6));
    cushion.rotation.z = 0.2;
    cushion.rotation.x = z * 0.1;
    g.add(cushion);
  });
  return g;
}

// Mushroom lamp: lacquered dome on a thin stem over a domed foot; the underside glows.
export function mushroomLamp(color, scale = 1) {
  const g = new THREE.Group();
  const lacquer = LACQUER(color);
  const dome = mesh(new THREE.SphereGeometry(0.17, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), lacquer, 0, 0.42, 0);
  g.add(dome);
  const glow = new THREE.Mesh(new THREE.CircleGeometry(0.16, 32), new THREE.MeshStandardMaterial({ color: '#fff4dc', emissive: '#ffe2a8', emissiveIntensity: 1.6 }));
  glow.rotation.x = Math.PI / 2;
  glow.position.y = 0.415;
  g.add(glow);
  g.add(mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.4, 12), lacquer, 0, 0.21, 0));
  g.add(mesh(new THREE.SphereGeometry(0.1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), lacquer, 0, 0, 0));
  g.scale.setScalar(scale);
  return g;
}

// Pendant: a lacquered dome on a cable (replaces the plain drum shades over the table).
export function domePendant(color, drop = 2.2) {
  const g = new THREE.Group();
  const shade = mesh(new THREE.SphereGeometry(0.38, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshPhysicalMaterial({ color, roughness: 0.25, clearcoat: 1, side: THREE.DoubleSide }), 0, 0, 0);
  g.add(shade);
  const glow = new THREE.Mesh(new THREE.CircleGeometry(0.36, 40), new THREE.MeshStandardMaterial({ color: '#fff4dc', emissive: '#ffe2a8', emissiveIntensity: 1.4 }));
  glow.rotation.x = Math.PI / 2;
  glow.position.y = -0.005;
  g.add(glow);
  g.add(mesh(new THREE.CylinderGeometry(0.005, 0.005, drop, 6), new THREE.MeshStandardMaterial({ color: '#111' }), 0, drop / 2 + 0.38, 0));
  return g;
}

// Arc floor lamp: black stone base, a chrome arc, a brushed dome at the tip. Arcs toward +x.
export function arcLamp(reach = 1.6, height = 2.2) {
  const g = new THREE.Group();
  const chrome = CHROME();
  g.add(mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.06, 32), new THREE.MeshStandardMaterial({ color: '#111113', roughness: 0.3 }), 0, 0.03, 0));
  const pts = [];
  for (let i = 0; i <= 12; i += 1) {
    const t = i / 12;
    const a = t * Math.PI * 0.62;
    pts.push([Math.sin(a) * reach * 0.62, 0.06 + Math.sin(Math.min(t * 1.4, 1) * Math.PI / 2) * height - t * t * 0.25, 0]);
  }
  pts[pts.length - 1][0] = reach;
  g.add(tube(pts, 0.016, chrome));
  const [tx, ty] = pts[pts.length - 1];
  g.add(mesh(new THREE.SphereGeometry(0.2, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#c9ccd2', roughness: 0.3, metalness: 1, side: THREE.DoubleSide }), tx, ty - 0.12, 0));
  const glow = new THREE.Mesh(new THREE.CircleGeometry(0.19, 32), new THREE.MeshStandardMaterial({ color: '#fff4dc', emissive: '#ffe2a8', emissiveIntensity: 1.5 }));
  glow.rotation.x = Math.PI / 2;
  glow.position.set(tx, ty - 0.125, 0);
  g.add(glow);
  return g;
}

// Flip clock stuck on Monday 08:00, when the briefing lands.
export function flipClock() {
  const g = new THREE.Group();
  const chrome = CHROME();
  const face = canvasTex(512, 220, (ctx, w, h) => {
    ctx.fillStyle = '#1d1e22';
    ctx.fillRect(0, 0, w, h);
    ['08', '00'].forEach((d, i) => {
      const x = 16 + i * (w / 2);
      ctx.fillStyle = '#f4f4f2';
      ctx.beginPath();
      ctx.roundRect(x, 12, w / 2 - 32, h - 24, 14);
      ctx.fill();
      ctx.fillStyle = '#1d1e22';
      ctx.font = '600 150px Inter, Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(d, x + (w / 2 - 32) / 2, h / 2 + 54);
      ctx.fillRect(x, h / 2 - 2, w / 2 - 32, 4);
    });
    ctx.fillStyle = '#d6402f';
    ctx.font = '700 26px Inter, Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('MON', 28, 44);
  });
  g.add(mesh(new THREE.BoxGeometry(0.26, 0.12, 0.07), [chrome, chrome, chrome, chrome, new THREE.MeshStandardMaterial({ map: face, roughness: 0.4 }), chrome], 0, 0.1, 0));
  g.add(mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.04, 10), chrome, 0, 0.025, 0));
  const foot = mesh(new THREE.SphereGeometry(0.06, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), chrome, 0, 0, 0);
  foot.scale.y = 0.4;
  g.add(foot);
  return g;
}

// A row of books of slightly different sizes, for the shelf.
function books(count, w, colors) {
  const g = new THREE.Group();
  let x = -w / 2;
  for (let i = 0; i < count; i += 1) {
    const t = 0.03 + ((i * 7) % 3) * 0.012;
    const h = 0.24 + ((i * 5) % 4) * 0.025;
    g.add(mesh(new THREE.BoxGeometry(t, h, 0.18), new THREE.MeshStandardMaterial({ color: colors[i % colors.length], roughness: 0.8 }), x + t / 2, h / 2, 0));
    x += t + 0.004;
  }
  return g;
}

// Wire magazine rack: stacked chrome S-loops holding magazines.
export function wireRack() {
  const g = new THREE.Group();
  const chrome = CHROME();
  [0.02, 0.24, 0.46].forEach((y, i) => {
    for (let k = 0; k < 4; k += 1) {
      const z = -0.16 + k * 0.012;
      g.add(tube([[-0.28, y, z], [0.24, y, z], [0.3, y + 0.04, z], [0.3, y + 0.16, z], [0.24, y + 0.2, z], [-0.2, y + 0.2, z]], 0.006, chrome));
      g.add(tube([[-0.28, y, -z], [0.24, y, -z], [0.3, y + 0.04, -z], [0.3, y + 0.16, -z], [0.24, y + 0.2, -z], [-0.2, y + 0.2, -z]], 0.006, chrome));
    }
    const mags = books(6 - i, 0.32, ['#1e3d2f', '#2b2b2f', '#e9e4da', '#5b2a1f']);
    mags.position.set(-0.02, y + 0.02, 0);
    mags.rotation.z = -0.1;
    g.add(mags);
  });
  return g;
}

// Smoked acrylic S-shelf with books.
export function acrylicShelf() {
  const g = new THREE.Group();
  const acrylic = new THREE.MeshPhysicalMaterial({ color: '#3a1d14', roughness: 0.08, transmission: 0.35, transparent: true, opacity: 0.85, clearcoat: 1 });
  const pts = [];
  for (let i = 0; i <= 60; i += 1) {
    const t = i / 60;
    const y = t * 0.9;
    const x = Math.sin(t * Math.PI * 3) * 0.28 * (t < 0.02 || t > 0.98 ? 1 : 1);
    pts.push(new THREE.Vector2(x, y));
  }
  const shape = new THREE.Shape();
  pts.forEach((p, i) => (i ? shape.lineTo(p.x, p.y) : shape.moveTo(p.x, p.y)));
  for (let i = pts.length - 1; i >= 0; i -= 1) shape.lineTo(pts[i].x + 0.02, pts[i].y);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.36, bevelEnabled: false, curveSegments: 4 });
  geo.translate(0, 0, -0.18);
  g.add(shadow(new THREE.Mesh(geo, acrylic)));
  [[0.3, '#1b2a44'], [0.6, '#e8e2d6']].forEach(([y, c]) => {
    const b = books(5, 0.24, [c, '#2b2b2f', '#a8442f']);
    b.position.set(0, y, 0);
    g.add(b);
  });
  return g;
}

// Brushed chrome cube side table, open on one side, books inside.
export function chromeCube(size = 0.45) {
  const g = new THREE.Group();
  const chrome = new THREE.MeshStandardMaterial({ color: '#cfd2d8', roughness: 0.22, metalness: 1 });
  const s = size;
  g.add(mesh(new THREE.BoxGeometry(s, 0.02, s), chrome, 0, s, 0));
  g.add(mesh(new THREE.BoxGeometry(s, 0.02, s), chrome, 0, 0.01, 0));
  g.add(mesh(new THREE.BoxGeometry(0.02, s, s), chrome, -s / 2, s / 2, 0));
  g.add(mesh(new THREE.BoxGeometry(s, s, 0.02), chrome, 0, s / 2, -s / 2));
  const b = books(5, s * 0.6, ['#e9e4da', '#2b2b2f', '#8a6a3c']);
  b.position.set(0.02, 0.02, 0.04);
  g.add(b);
  return g;
}

// Matte black ceiling fan with a light; the blades are registered to spin slowly.
export function ceilingFan(spinners) {
  const g = new THREE.Group();
  const black = new THREE.MeshStandardMaterial({ color: '#141416', roughness: 0.55, metalness: 0.3 });
  g.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 8), black, 0, 0.25, 0));
  g.add(mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.16, 32), black, 0, -0.05, 0));
  const light = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.02, 32), new THREE.MeshStandardMaterial({ color: '#fff4dc', emissive: '#ffe2a8', emissiveIntensity: 1.2 }));
  light.position.y = -0.14;
  g.add(light);
  const blades = new THREE.Group();
  for (let i = 0; i < 5; i += 1) {
    const blade = mesh(new THREE.BoxGeometry(0.75, 0.015, 0.16), black, 0.5, 0, 0);
    const holder = new THREE.Group();
    holder.add(blade);
    holder.rotation.y = (i / 5) * Math.PI * 2;
    blade.rotation.x = 0.12;
    blades.add(holder);
  }
  blades.position.y = -0.02;
  g.add(blades);
  spinners.push(blades);
  return g;
}

// A wavy-edged rug with a checker border, after the living-room board. Colour from the palette.
export function wavyRug(w, d, color) {
  const tex = canvasTex(512, 400, (ctx, cw, ch) => {
    ctx.clearRect(0, 0, cw, ch);
    const wave = (t, amp) => Math.sin(t * Math.PI * 10) * amp;
    ctx.beginPath();
    for (let i = 0; i <= 200; i += 1) { const t = i / 200; ctx.lineTo(t * cw, 14 + wave(t, 10)); }
    for (let i = 0; i <= 160; i += 1) { const t = i / 160; ctx.lineTo(cw - 14 - wave(t, 10), t * ch); }
    for (let i = 200; i >= 0; i -= 1) { const t = i / 200; ctx.lineTo(t * cw, ch - 14 - wave(t, 10)); }
    for (let i = 160; i >= 0; i -= 1) { const t = i / 160; ctx.lineTo(14 + wave(t, 10), t * ch); }
    ctx.closePath();
    ctx.fillStyle = '#b3262c';
    ctx.fill();
    ctx.fillStyle = '#f1ece2';
    ctx.fillRect(40, 40, cw - 80, ch - 80);
    for (let y = 40; y < ch - 40; y += 16) {
      for (let x = 40; x < cw - 40; x += 16) {
        if (((x + y) / 16) % 2 === 0 && (x < 72 || x > cw - 88 || y < 72 || y > ch - 88)) {
          ctx.fillStyle = '#1b1b1d';
          ctx.fillRect(x, y, 16, 16);
        }
      }
    }
    ctx.fillStyle = color;
    ctx.fillRect(88, 88, cw - 176, ch - 176);
    ctx.fillStyle = 'rgba(179, 38, 44, 0.85)';
    for (let y = 108; y < ch - 100; y += 26) for (let x = 108; x < cw - 100; x += 30) { ctx.beginPath(); ctx.arc(x, y, 3.5, 0, Math.PI * 2); ctx.fill(); }
  });
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 1 }));
  rug.rotation.x = -Math.PI / 2;
  rug.receiveShadow = true;
  return rug;
}

// Framed prints for a gallery wall: the licensed Bauhaus poster plus three original prints.
export function galleryWall() {
  const g = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({ color: '#141416', roughness: 0.5 });
  function framed(w, h, map, x, y) {
    const f = new THREE.Group();
    f.add(mesh(new THREE.BoxGeometry(w + 0.06, h + 0.06, 0.03), frameMat, 0, 0, 0));
    const art = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map, roughness: 0.8 }));
    art.position.z = 0.016;
    f.add(art);
    f.position.set(x, y, 0);
    g.add(f);
  }
  const poster = new THREE.TextureLoader().load('/decor/poster-bauhaus.png');
  poster.colorSpace = THREE.SRGBColorSpace;
  framed(0.5, 0.8, poster, 0, 0);
  framed(0.36, 0.36, canvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#f2efe8'; ctx.fillRect(0, 0, w, h);
    const colors = ['#d6402f', '#1f4fb5', '#e9b92f', '#1b1b1d'];
    for (let i = 0; i < 26; i += 1) { ctx.fillStyle = colors[i % 4]; ctx.fillRect(30 + ((i * 53) % 180), 30 + ((i * 97) % 180), 14, 14); }
  }), 0.55, 0.22);
  framed(0.4, 0.4, canvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#f2efe8'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1e6b45';
    for (let x = 16; x < w; x += 22) ctx.fillRect(x, 0, 11, h);
  }), 0.6, -0.26);
  framed(0.22, 0.22, canvasTex(128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#b3262c'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#f2efe8'; ctx.fillRect(40, 40, 48, 48);
  }), 1.02, 0.05);
  return g;
}

