// Builds the office from simple shapes. No model files: boxes, cylinders and canvas textures.
// Returns the scene graph plus the "boards" (memo, whiteboard, TV, calendar, posters) whose
// textures officeBoards.js redraws from live data.
import * as THREE from 'three';
import { cantileverChair, loungeChair, leatherSofa, mushroomLamp, domePendant, arcLamp, flipClock, wireRack, acrylicShelf, chromeCube, ceilingFan, wavyRug, galleryWall } from './officeFurniture';

// Material colours come from the active palette (lib/officePalettes.js); set by buildOffice().
let C = null;

// A matte material in one colour (opts can add shine or metal).
function mat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0, ...opts });
}

// A box w x h x d centred on (x, y, z).
function box(w, h, d, material, x, y, z) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

// A cylinder (or cone, when the radii differ) centred on (x, y, z).
function cyl(rTop, rBottom, h, material, x, y, z, seg = 24) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBottom, h, seg), material);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

// A texture drawn with the 2D canvas API (rugs, labels, screens).
function canvasTexture(w, h, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// A flat board that shows a canvas texture; officeBoards swaps the map later.
// A flat panel whose texture is replaced with live data later (see officeBoards.js).
function board(w, h, x, y, z, rotY = 0) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.6 }));
  m.position.set(x, y, z);
  m.rotation.y = rotY;
  m.receiveShadow = true;
  return m;
}

// Floor, walls, windows, ceiling and lights.
function buildRoom(g) {
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 12), mat(C.floor, { roughness: 0.55 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0.5, 0, 0.5);
  floor.receiveShadow = true;
  g.add(floor);

  g.add(box(16, 6, 0.2, mat(C.wall), 0.5, 3, -5.1));
  g.add(box(16, 0.14, 0.06, mat(C.oakDark), 0.5, 0.07, -4.98));

  const brick = canvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = C.mortar;
    ctx.fillRect(0, 0, w, h);
    for (let row = 0; row < 16; row += 1) {
      for (let col = -1; col < 8; col += 1) {
        const shade = 0.85 + ((row * 7 + col * 13) % 5) * 0.04;
        ctx.fillStyle = C.brick;
        ctx.globalAlpha = shade;
        ctx.fillRect(col * 64 + (row % 2) * 32 + 3, row * 32 + 3, 58, 26);
        ctx.globalAlpha = 1;
      }
    }
  });
  brick.wrapS = THREE.RepeatWrapping;
  brick.wrapT = THREE.RepeatWrapping;
  brick.repeat.set(4, 2.4);

  const brickMat = mat('#ffffff', { map: brick });
  g.add(box(0.2, 6, 5.4, brickMat, -7.1, 3, 3.3));
  g.add(box(0.2, 6, 1.6, brickMat, -7.1, 3, -4.2));
  g.add(box(0.2, 0.7, 4, brickMat, -7.1, 0.35, -1.4));
  g.add(box(0.2, 2.5, 4, brickMat, -7.1, 4.75, -1.4));

  const sky = canvasTexture(512, 512, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, C.skyTop);
    grad.addColorStop(1, C.skyBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = C.cloud;
    [[120, 160, 70], [200, 150, 90], [300, 175, 60], [380, 300, 80], [440, 290, 55]].forEach(([x, y, r]) => {
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();
    });
  });
  const skyPlane = new THREE.Mesh(new THREE.PlaneGeometry(4, 2.8), new THREE.MeshBasicMaterial({ map: sky }));
  skyPlane.position.set(-7.25, 2.1, -1.4);
  skyPlane.rotation.y = Math.PI / 2;
  g.add(skyPlane);

  const frame = mat(C.frame, { roughness: 0.4, metalness: 0.4 });
  [-3.4, -2.07, -0.73, 0.6].forEach((z) => g.add(box(0.08, 2.8, 0.06, frame, -7.0, 2.1, z)));
  [0.7, 2.1, 3.5].forEach((y) => g.add(box(0.08, 0.06, 4, frame, -7.0, y, -1.4)));

  const beamMat = mat(C.beam);
  // Beams stop short of the open front so they never block the camera.
  [-3.5, -1, 1.5, 4, 6.5].forEach((x) => g.add(box(0.3, 0.4, 6.5, beamMat, x, 5.6, -1.9)));
  const duct = cyl(0.2, 0.2, 15, mat(C.steel, { metalness: 0.6, roughness: 0.35 }), 0.5, 5.0, -3.9);
  duct.rotation.z = Math.PI / 2;
  g.add(duct);
}

// The meeting table with the memo (Briefing station) and its chairs and pendants.
function buildTable(g) {
  const oak = mat(C.oak, { roughness: 0.55 });
  g.add(box(3.4, 0.12, 1.6, oak, 0, 0.95, 0.3));
  [[-1.5, -0.55], [1.5, -0.55], [-1.5, 1.15], [1.5, 1.15]].forEach(([x, z]) => g.add(box(0.12, 0.9, 0.12, oak, x, 0.45, z)));
  g.add(box(3.1, 0.08, 0.08, oak, 0, 0.3, 0.3));

  // Chrome cantilever chairs around the table (mid-century, after the client's boards).
  [[-1.1, -0.75, 0], [0, -0.75, 0], [1.1, -0.75, 0], [-1.1, 1.35, Math.PI], [0, 1.35, Math.PI], [1.1, 1.35, Math.PI], [2.25, 0.3, -Math.PI / 2]].forEach(([x, z, r]) => {
    const chair = cantileverChair();
    chair.position.set(x, 0, z);
    chair.rotation.y = r;
    g.add(chair);
  });

  // Lacquered dome pendants in the palette's lamp colour.
  [[-1, 0.1], [0, 0.45], [1, 0.1]].forEach(([x, z]) => {
    const pendant = domePendant(C.mushroom, 1.9);
    pendant.position.set(x, 3.25, z);
    g.add(pendant);
  });

  const clock = flipClock();
  clock.position.set(1.3, 1.01, -0.1);
  clock.rotation.y = -0.35;
  g.add(clock);

  const memo = board(0.66, 0.86, -0.35, 1.012, 0.35);
  memo.rotation.x = -Math.PI / 2;
  memo.rotation.z = 0.08;
  g.add(memo);
  const sheet = mat(C.paper);
  const s1 = box(0.5, 0.004, 0.66, sheet, 0.55, 1.012, 0.15);
  s1.rotation.y = -0.25;
  g.add(s1);
  g.add(cyl(0.05, 0.045, 0.11, mat(C.terracotta), 0.95, 1.07, 0.6, 16));
  return memo;
}

// The whiteboard on its stand (Action plan station).
function buildWhiteboard(g) {
  const group = new THREE.Group();
  const steel = mat(C.steel, { metalness: 0.6, roughness: 0.35 });
  group.add(box(2.5, 1.5, 0.06, mat('#d5d8db', { metalness: 0.5, roughness: 0.4 }), 0, 1.65, 0));
  const face = board(2.4, 1.4, 0, 1.65, 0.035);
  group.add(face);
  group.add(box(0.06, 1.7, 0.06, steel, -1.15, 0.85, 0.05));
  group.add(box(0.06, 1.7, 0.06, steel, 1.15, 0.85, 0.05));
  group.add(box(0.7, 0.04, 0.5, steel, -1.15, 0.03, 0.05));
  group.add(box(0.7, 0.04, 0.5, steel, 1.15, 0.03, 0.05));
  group.add(box(2.3, 0.04, 0.12, steel, 0, 0.88, 0.08));
  group.position.set(4.6, 0, -2.6);
  group.rotation.y = -0.55;
  g.add(group);
  return face;
}

// The TV wall (Visibility), calendar (Progress) and pegboard (Sources).
function buildMediaWall(g) {
  g.add(box(2.4, 1.4, 0.08, mat(C.black, { roughness: 0.3 }), -1.8, 2.4, -4.96));
  const tv = board(2.24, 1.26, -1.8, 2.4, -4.91);
  tv.material = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  g.add(tv);
  g.add(box(2.8, 0.5, 0.5, mat(C.oakDark), -1.8, 0.25, -4.7));
  const consoleLamp = mushroomLamp(C.mushroom, 1.1);
  consoleLamp.position.set(-2.85, 0.5, -4.7);
  g.add(consoleLamp);
  const gallery = galleryWall();
  gallery.position.set(-0.3, 2.45, -4.98);
  g.add(gallery);

  const pegTex = canvasTexture(512, 384, (ctx, w, h) => {
    ctx.fillStyle = C.pegboard;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(80,60,30,0.35)';
    for (let y = 12; y < h; y += 24) for (let x = 12; x < w; x += 24) ctx.fillRect(x - 2, y - 2, 4, 4);
    [[C.pegCards[0], 40, 40, 120, 90], [C.pegCards[1], 190, 60, 110, 140], [C.pegCards[2], 330, 40, 130, 80], [C.pegCards[3], 330, 160, 90, 120], [C.paper, 60, 170, 110, 150]].forEach(([c, x, y, cw, ch]) => {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, cw, ch);
    });
  });
  const peg = board(2.2, 1.6, 2.2, 2.1, -4.98);
  peg.material = mat('#ffffff', { map: pegTex });
  g.add(peg);

  const cal = board(1.1, 1.3, -4.6, 2.25, -4.98);
  g.add(cal);
  return { tv, cal, peg };
}

// The glass phone booth with its screen (Prompts station).
function buildBooth(g) {
  const group = new THREE.Group();
  const shell = mat(C.booth, { roughness: 0.5 });
  group.add(box(1.3, 0.12, 1.3, shell, 0, 2.35, 0));
  group.add(box(1.3, 0.1, 1.3, shell, 0, 0.05, 0));
  group.add(box(0.08, 2.3, 1.3, shell, -0.61, 1.2, 0));
  group.add(box(1.3, 2.3, 0.08, shell, 0, 1.2, -0.61));
  group.add(box(1.3, 2.3, 0.08, shell, 0, 1.2, 0.61));
  const glass = new THREE.Mesh(new THREE.BoxGeometry(0.03, 2.1, 1.14), new THREE.MeshStandardMaterial({ color: C.glass, transparent: true, opacity: 0.28, roughness: 0.1 }));
  glass.position.set(0.63, 1.2, 0);
  group.add(glass);
  group.add(box(0.5, 0.06, 0.4, mat(C.oak), -0.3, 1.0, 0));
  group.add(box(0.12, 0.22, 0.08, mat(C.black), -0.55, 1.35, 0.42));
  // Screen on the back wall that mirrors a live call (drawn by officeBoards.drawBoothScreen).
  const screen = board(1.0, 0.66, -0.56, 1.75, -0.05, Math.PI / 2);
  screen.material = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  group.add(screen);
  const sign = board(1.0, 0.24, 0.66, 2.55, 0, Math.PI / 2);
  sign.material = new THREE.MeshBasicMaterial({
    map: canvasTexture(512, 128, (ctx, w, h) => {
      ctx.fillStyle = C.sign;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = C.signText;
      ctx.font = 'bold 64px Anton, Impact, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('ASK THE ENGINES', w / 2, h / 2 + 4);
    }),
  });
  group.add(sign);
  group.position.set(-5.9, 0, -3.6);
  g.add(group);
  return screen;
}

// The sofa corner with the posters (Competitors station), lamps, rug and ceiling fan.
function buildLounge(g, spinners) {
  const rug = wavyRug(3.8, 3.0, C.rug);
  rug.position.set(-5.0, 0.006, 2.4);
  g.add(rug);

  const sofa = leatherSofa(2.6);
  sofa.position.set(-6.4, 0, 2.4);
  g.add(sofa);

  // Round white coffee table on a dark cross base, with a little mushroom lamp and a magazine.
  const top = cyl(0.5, 0.5, 0.05, mat('#f4f4f2', { roughness: 0.3 }), -4.9, 0.42, 2.4, 40);
  g.add(top);
  [0, Math.PI / 2].forEach((r) => {
    const bar = box(0.8, 0.05, 0.08, mat('#3a2418', { roughness: 0.5 }), -4.9, 0.05, 2.4);
    bar.rotation.y = r;
    g.add(bar);
  });
  g.add(cyl(0.035, 0.035, 0.38, mat('#c9ccd2', { metalness: 1, roughness: 0.2 }), -4.9, 0.23, 2.4, 12));
  const little = mushroomLamp(C.mushroom, 0.55);
  little.position.set(-5.05, 0.445, 2.25);
  g.add(little);
  const mag = box(0.28, 0.01, 0.2, mat('#e9e4da'), -4.7, 0.45, 2.55);
  mag.rotation.y = 0.4;
  g.add(mag);

  const lounge = loungeChair();
  lounge.position.set(-3.55, 0, 3.55);
  lounge.rotation.y = -2.29;
  g.add(lounge);

  // In the corner, arcing over the lounge chair, clear of the posters on the wall.
  const arc = arcLamp(1.9, 2.3);
  arc.position.set(-6.6, 0, 4.4);
  arc.rotation.y = 0.3;
  g.add(arc);

  const cube = chromeCube(0.45);
  cube.position.set(-6.45, 0, 0.55);
  cube.rotation.y = Math.PI / 2;
  g.add(cube);
  const cubeLamp = mushroomLamp(C.mushroom, 0.6);
  cubeLamp.position.set(-6.45, 0.46, 0.55);
  g.add(cubeLamp);

  const fan = ceilingFan(spinners);
  fan.position.set(-3.5, 4.95, 0.9);
  g.add(fan);

  const posters = board(2.2, 1.3, -6.98, 2.25, 2.4, Math.PI / 2);
  g.add(posters);
  return posters;
}

// A potted plant at (x, z).
function plant(g, x, z, scale = 1) {
  g.add(cyl(0.28 * scale, 0.22 * scale, 0.5 * scale, mat(C.pot), x, 0.25 * scale, z, 20));
  const leaf = mat(C.leaf, { roughness: 0.9 });
  [[0, 1.0, 0, 0.45], [0.2, 1.35, 0.1, 0.35], [-0.18, 1.3, -0.08, 0.32], [0.05, 1.6, -0.05, 0.25]].forEach(([dx, y, dz, r]) => {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r * scale, 0), leaf);
    m.position.set(x + dx * scale, y * scale, z + dz * scale);
    m.castShadow = true;
    g.add(m);
  });
}

// Puts the whole room together with the palette's colours. Returns the group, the boards to
// draw on and the objects that turn (spinners).
export function buildOffice(palette) {
  C = palette.materials;
  const group = new THREE.Group();
  buildRoom(group);
  const memo = buildTable(group);
  const whiteboard = buildWhiteboard(group);
  const { tv, cal, peg } = buildMediaWall(group);
  const booth = buildBooth(group);
  const spinners = [];
  const posters = buildLounge(group, spinners);
  plant(group, -6.4, -0.2, 1.2);
  plant(group, -6.5, 5.3, 1);
  plant(group, 6.4, -4.2, 1.3);
  const rack = wireRack();
  rack.position.set(3.95, 0, -4.6);
  group.add(rack);
  const shelf = acrylicShelf();
  shelf.position.set(6.4, 0, -0.9);
  shelf.rotation.y = -0.9;
  group.add(shelf);
  return { group, spinners, boards: { memo, whiteboard, tv, calendar: cal, posters, booth, pegboard: peg } };
}
